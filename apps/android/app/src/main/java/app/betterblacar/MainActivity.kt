package app.betterblacar

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private companion object {
        const val HOME_URL = "https://www.blablacar.in/"
        const val ALLOWED_ORIGIN = "https://www.blablacar.in"
        const val PREFS_NAME = "betterblacar_prefs"
        const val LOADING_FALLBACK_MS = 9000L
    }

    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private lateinit var loadingCurtain: LinearLayout
    private lateinit var loadingActions: LinearLayout
    private lateinit var loadingStatus: TextView
    private lateinit var returnPill: Button

    private val mainHandler = Handler(Looper.getMainLooper())
    private var bundledScript: String = ""
    private var supportsDocStartScript = false
    private var pendingSharedUrl: String = ""
    private var uiReady = false
    private var lastInsetsJson: String = """{"top":0,"right":0,"bottom":0,"left":0}"""

    private val fallbackRunnable = Runnable {
        if (!uiReady) {
            loadingStatus.text = "Taking longer than usual to connect to blablacar.in."
            loadingActions.visibility = View.VISIBLE
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        bundledScript = runCatching {
            assets.open("bundle.js").bufferedReader().use { it.readText() }
        }.getOrElse { "" }

        pendingSharedUrl = extractSearchUrlFromIntent(intent)

        rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#FAF9F6"))
        }

        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#FAF9F6"))
        }
        rootLayout.addView(webView)

        loadingCurtain = buildLoadingCurtain()
        rootLayout.addView(loadingCurtain)

        returnPill = buildReturnPill()
        rootLayout.addView(returnPill)

        setContentView(rootLayout)

        ViewCompat.setOnApplyWindowInsetsListener(rootLayout) { _, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or
                    WindowInsetsCompat.Type.displayCutout() or
                    WindowInsetsCompat.Type.ime()
            )
            val density = resources.displayMetrics.density.coerceAtLeast(1f)
            val topDp = (insets.top / density).toInt()
            val rightDp = (insets.right / density).toInt()
            val bottomDp = (insets.bottom / density).toInt()
            val leftDp = (insets.left / density).toInt()
            lastInsetsJson = JSONObject()
                .put("top", topDp)
                .put("right", rightDp)
                .put("bottom", bottomDp)
                .put("left", leftDp)
                .toString()

            val pillLp = returnPill.layoutParams as FrameLayout.LayoutParams
            pillLp.topMargin = insets.top + dp(10)
            returnPill.layoutParams = pillLp

            pushSafeAreaToJs()
            windowInsets
        }

        configureWebView()
        setupBackNavigation()

        mainHandler.postDelayed(fallbackRunnable, LOADING_FALLBACK_MS)
        webView.loadUrl(HOME_URL)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val shared = extractSearchUrlFromIntent(intent)
        if (shared.isNotEmpty()) {
            pendingSharedUrl = shared
            if (uiReady) {
                val quoted = JSONObject.quote(shared)
                webView.evaluateJavascript(
                    "window.__BETTERBLACAR_OPEN_SHARED_URL__ && window.__BETTERBLACAR_OPEN_SHARED_URL__($quoted);",
                    null
                )
                pendingSharedUrl = ""
            }
        }
    }

    override fun onDestroy() {
        mainHandler.removeCallbacks(fallbackRunnable)
        webView.destroy()
        super.onDestroy()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val cookies = CookieManager.getInstance()
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(webView, true)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            loadsImagesAutomatically = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
        }

        webView.addJavascriptInterface(NativeBridge(), "BetterBlaCarNative")

        supportsDocStartScript =
            bundledScript.isNotEmpty() &&
            WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)

        if (supportsDocStartScript) {
            WebViewCompat.addDocumentStartJavaScript(
                webView,
                bundledScript,
                setOf(ALLOWED_ORIGIN)
            )
        }

        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                super.onPageFinished(view, url)
                if (!supportsDocStartScript && bundledScript.isNotEmpty() && isBlaBlaHost(url)) {
                    view.evaluateJavascript(bundledScript, null)
                }
                pushSafeAreaToJs()
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val uri = request.url
                if (!request.isForMainFrame) return false
                if (uri.scheme != "https") {
                    openExternal(uri.toString())
                    return true
                }
                val host = uri.host?.lowercase().orEmpty()
                val path = uri.path.orEmpty()
                val isBlaBla = host == "blablacar.in" || host.endsWith(".blablacar.in") ||
                    host == "blablacar.com" || host.endsWith(".blablacar.com")
                val isVerification = host.endsWith("captcha-delivery.com") || host.endsWith("datadome.co")

                if (isBlaBla && path.startsWith("/trip") && !path.startsWith("/trip/search")) {
                    openExternal(uri.toString())
                    return true
                }
                if (!isBlaBla && !isVerification) {
                    openExternal(uri.toString())
                    return true
                }
                return false
            }
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (returnPill.visibility == View.VISIBLE) {
                    hideNativeWebView()
                    return
                }
                if (!uiReady) {
                    finish()
                    return
                }
                webView.evaluateJavascript(
                    "(function(){return Boolean(window.__BETTERBLACAR_HANDLE_BACK__ && window.__BETTERBLACAR_HANDLE_BACK__());})();"
                ) { result ->
                    if (result != "true") {
                        finish()
                    }
                }
            }
        })
    }

    private fun hideNativeWebView() {
        returnPill.visibility = View.GONE
        webView.evaluateJavascript(
            "window.__BETTERBLACAR_HIDE_WEBVIEW__ && window.__BETTERBLACAR_HIDE_WEBVIEW__();",
            null
        )
    }

    private fun pushSafeAreaToJs() {
        val quoted = JSONObject.quote(lastInsetsJson)
        webView.evaluateJavascript(
            "window.__BETTERBLACAR_SET_SAFE_AREA__ && window.__BETTERBLACAR_SET_SAFE_AREA__($quoted);",
            null
        )
    }

    private fun isBlaBlaHost(url: String): Boolean {
        return runCatching {
            val host = Uri.parse(url).host?.lowercase().orEmpty()
            host == "www.blablacar.in"
        }.getOrDefault(false)
    }

    private fun extractSearchUrlFromIntent(intent: Intent?): String {
        if (intent == null) return ""
        val raw = when (intent.action) {
            Intent.ACTION_SEND -> intent.getStringExtra(Intent.EXTRA_TEXT).orEmpty()
            Intent.ACTION_VIEW -> intent.dataString.orEmpty()
            else -> ""
        }
        val match = Regex("""https://(?:www\.)?blablacar\.in/search\S*""").find(raw)
        return match?.value?.trimEnd('.', ',', ')', '>') ?: ""
    }

    private fun isBlaBlaPackage(pkg: String): Boolean {
        val low = pkg.lowercase()
        return low == "com.comuto" || low.contains("blablacar") || low.contains("comuto")
    }

    private fun openExternal(rawUrl: String, mode: String = "app") {
        runCatching {
            val uri = Uri.parse(rawUrl)
            if (uri.scheme != "https" && uri.scheme != "http") return

            if (mode == "browser") {
                val probe = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com"))
                    .addCategory(Intent.CATEGORY_BROWSABLE)
                val defaultPkg = packageManager.resolveActivity(probe, 0)?.activityInfo?.packageName
                val browsers = packageManager.queryIntentActivities(probe, 0)
                    .map { it.activityInfo.packageName }
                    .filter { it != packageName && !isBlaBlaPackage(it) }
                    .distinct()
                val targetPkg = when {
                    defaultPkg != null && defaultPkg != packageName && !isBlaBlaPackage(defaultPkg) &&
                        defaultPkg != "android" -> defaultPkg
                    browsers.isNotEmpty() -> browsers.first()
                    else -> null
                }
                val browserIntent = Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)
                if (targetPkg != null) {
                    browserIntent.setPackage(targetPkg)
                }
                startActivity(browserIntent)
                return
            }

            // Default ("app"): target BlaBlaCar app directly if installed, else fall back cleanly
            val viewIntent = Intent(Intent.ACTION_VIEW, uri)
            val appMatches = packageManager.queryIntentActivities(viewIntent, 0)
                .map { it.activityInfo.packageName }
                .firstOrNull { isBlaBlaPackage(it) }
            if (appMatches != null) {
                runCatching {
                    startActivity(Intent(Intent.ACTION_VIEW, uri).setPackage(appMatches))
                    return
                }
            }
            startActivity(viewIntent)
        }.onFailure {
            Toast.makeText(this, "No app found to open link", Toast.LENGTH_SHORT).show()
        }
    }

    private fun buildLoadingCurtain(): LinearLayout {
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#FAF9F6"))
            setPadding(dp(24), dp(24), dp(24), dp(24))
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )

            val logo = TextView(this@MainActivity).apply {
                text = "BB"
                textSize = 24f
                typeface = Typeface.DEFAULT_BOLD
                setTextColor(Color.parseColor("#FAF9F6"))
                gravity = Gravity.CENTER
                background = GradientDrawable().apply {
                    shape = GradientDrawable.RECTANGLE
                    cornerRadius = dp(18).toFloat()
                    setColor(Color.parseColor("#141413"))
                }
                layoutParams = LinearLayout.LayoutParams(dp(64), dp(64)).apply {
                    bottomMargin = dp(14)
                }
            }
            addView(logo)

            val title = TextView(this@MainActivity).apply {
                text = "BetterBlaCar"
                textSize = 22f
                typeface = Typeface.DEFAULT_BOLD
                setTextColor(Color.parseColor("#141413"))
            }
            addView(title)

            loadingStatus = TextView(this@MainActivity).apply {
                text = getString(R.string.starting_label)
                textSize = 13f
                setTextColor(Color.parseColor("#57534E"))
                gravity = Gravity.CENTER
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply {
                    topMargin = dp(6)
                    bottomMargin = dp(16)
                }
            }
            addView(loadingStatus)

            addView(ProgressBar(this@MainActivity))

            loadingActions = LinearLayout(this@MainActivity).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER
                visibility = View.GONE
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply { topMargin = dp(18) }

                addView(Button(this@MainActivity).apply {
                    text = "Retry"
                    setOnClickListener {
                        loadingCurtain.visibility = View.VISIBLE
                        loadingActions.visibility = View.GONE
                        loadingStatus.text = getString(R.string.starting_label)
                        mainHandler.removeCallbacks(fallbackRunnable)
                        mainHandler.postDelayed(fallbackRunnable, LOADING_FALLBACK_MS)
                        webView.loadUrl(HOME_URL)
                    }
                })
                addView(Button(this@MainActivity).apply {
                    text = "Show Page"
                    setOnClickListener {
                        loadingCurtain.visibility = View.GONE
                        returnPill.visibility = View.VISIBLE
                    }
                })
            }
            addView(loadingActions)
        }
    }

    private fun buildReturnPill(): Button {
        return Button(this).apply {
            text = getString(R.string.return_to_app)
            isAllCaps = false
            setTextColor(Color.WHITE)
            textSize = 13f
            typeface = Typeface.DEFAULT_BOLD
            background = GradientDrawable().apply {
                shape = GradientDrawable.RECTANGLE
                cornerRadius = dp(999).toFloat()
                setColor(Color.parseColor("#141413"))
            }
            setPadding(dp(16), dp(8), dp(16), dp(8))
            elevation = dp(8).toFloat()
            visibility = View.GONE
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.TOP or Gravity.CENTER_HORIZONTAL
            ).apply {
                topMargin = dp(36)
            }
            setOnClickListener { hideNativeWebView() }
        }
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }

    private inner class NativeBridge {
        @JavascriptInterface
        fun openExternalUrl(url: String) {
            mainHandler.post { openExternal(url, "app") }
        }

        @JavascriptInterface
        fun openExternalUrlWithMode(url: String, mode: String) {
            val safeMode = if (mode == "browser") "browser" else "app"
            mainHandler.post { openExternal(url, safeMode) }
        }

        @JavascriptInterface
        fun haptic(kind: String) {
            mainHandler.post {
                val feedback = if (kind == "success" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    HapticFeedbackConstants.CONFIRM
                } else {
                    HapticFeedbackConstants.KEYBOARD_TAP
                }
                rootLayout.performHapticFeedback(feedback)
            }
        }

        @JavascriptInterface
        fun resetGuestSession() {
            mainHandler.post {
                uiReady = false
                loadingActions.visibility = View.GONE
                loadingStatus.text = "Refreshing session…"
                loadingCurtain.alpha = 1f
                loadingCurtain.visibility = View.VISIBLE
                returnPill.visibility = View.GONE
                val cm = CookieManager.getInstance()
                cm.removeAllCookies {
                    cm.flush()
                    webView.clearCache(true)
                    mainHandler.removeCallbacks(fallbackRunnable)
                    mainHandler.postDelayed(fallbackRunnable, LOADING_FALLBACK_MS)
                    webView.loadUrl(HOME_URL)
                }
            }
        }

        @JavascriptInterface
        fun setWebViewVisible(visible: Boolean) {
            mainHandler.post {
                returnPill.visibility = if (visible) View.VISIBLE else View.GONE
            }
        }

        @JavascriptInterface
        fun notifyUiState(state: String) {
            mainHandler.post {
                if (!uiReady && (state == "home" || state == "results")) {
                    uiReady = true
                    mainHandler.removeCallbacks(fallbackRunnable)
                    loadingCurtain.animate()
                        .alpha(0f)
                        .setDuration(180)
                        .withEndAction { loadingCurtain.visibility = View.GONE }
                        .start()
                    pushSafeAreaToJs()
                }
                if (state == "home" || state == "results") {
                    returnPill.visibility = View.GONE
                }
            }
        }

        @JavascriptInterface
        fun getInitialSharedUrl(): String = pendingSharedUrl

        @JavascriptInterface
        fun clearInitialSharedUrl() {
            pendingSharedUrl = ""
        }

        @JavascriptInterface
        fun saveLocalJson(key: String, json: String) {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .edit()
                .putString(key, json)
                .apply()
        }

        @JavascriptInterface
        fun loadLocalJson(key: String): String {
            return getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                .getString(key, "")
                .orEmpty()
        }

        @JavascriptInterface
        fun getSafeAreaInsets(): String = lastInsetsJson
    }
}
