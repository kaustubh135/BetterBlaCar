// ==UserScript==
// @name         BetterBlaCar — Filter & Route Map
// @namespace    https://github.com/betterblacar
// @version      0.1.0
// @description  Filter BlaBlaCar rides by exact pickup & dropoff distance, area, and driver route on an interactive map.
// @match        https://www.blablacar.in/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/leaflet/dist/leaflet-src.js
  var require_leaflet_src = __commonJS({
    "node_modules/leaflet/dist/leaflet-src.js"(exports, module) {
      (function(global, factory) {
        typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.leaflet = {}));
      })(exports, function(exports2) {
        "use strict";
        var version = "1.9.4";
        function extend(dest) {
          var i4, j3, len, src;
          for (j3 = 1, len = arguments.length; j3 < len; j3++) {
            src = arguments[j3];
            for (i4 in src) {
              dest[i4] = src[i4];
            }
          }
          return dest;
        }
        var create$2 = Object.create || /* @__PURE__ */ function() {
          function F() {
          }
          return function(proto) {
            F.prototype = proto;
            return new F();
          };
        }();
        function bind(fn, obj) {
          var slice = Array.prototype.slice;
          if (fn.bind) {
            return fn.bind.apply(fn, slice.call(arguments, 1));
          }
          var args = slice.call(arguments, 2);
          return function() {
            return fn.apply(obj, args.length ? args.concat(slice.call(arguments)) : arguments);
          };
        }
        var lastId = 0;
        function stamp(obj) {
          if (!("_leaflet_id" in obj)) {
            obj["_leaflet_id"] = ++lastId;
          }
          return obj._leaflet_id;
        }
        function throttle(fn, time, context) {
          var lock, args, wrapperFn, later;
          later = function() {
            lock = false;
            if (args) {
              wrapperFn.apply(context, args);
              args = false;
            }
          };
          wrapperFn = function() {
            if (lock) {
              args = arguments;
            } else {
              fn.apply(context, arguments);
              setTimeout(later, time);
              lock = true;
            }
          };
          return wrapperFn;
        }
        function wrapNum(x2, range, includeMax) {
          var max = range[1], min = range[0], d3 = max - min;
          return x2 === max && includeMax ? x2 : ((x2 - min) % d3 + d3) % d3 + min;
        }
        function falseFn() {
          return false;
        }
        function formatNum(num, precision) {
          if (precision === false) {
            return num;
          }
          var pow = Math.pow(10, precision === void 0 ? 6 : precision);
          return Math.round(num * pow) / pow;
        }
        function trim(str) {
          return str.trim ? str.trim() : str.replace(/^\s+|\s+$/g, "");
        }
        function splitWords(str) {
          return trim(str).split(/\s+/);
        }
        function setOptions(obj, options) {
          if (!Object.prototype.hasOwnProperty.call(obj, "options")) {
            obj.options = obj.options ? create$2(obj.options) : {};
          }
          for (var i4 in options) {
            obj.options[i4] = options[i4];
          }
          return obj.options;
        }
        function getParamString(obj, existingUrl, uppercase) {
          var params = [];
          for (var i4 in obj) {
            params.push(encodeURIComponent(uppercase ? i4.toUpperCase() : i4) + "=" + encodeURIComponent(obj[i4]));
          }
          return (!existingUrl || existingUrl.indexOf("?") === -1 ? "?" : "&") + params.join("&");
        }
        var templateRe = /\{ *([\w_ -]+) *\}/g;
        function template(str, data) {
          return str.replace(templateRe, function(str2, key) {
            var value = data[key];
            if (value === void 0) {
              throw new Error("No value provided for variable " + str2);
            } else if (typeof value === "function") {
              value = value(data);
            }
            return value;
          });
        }
        var isArray = Array.isArray || function(obj) {
          return Object.prototype.toString.call(obj) === "[object Array]";
        };
        function indexOf(array, el) {
          for (var i4 = 0; i4 < array.length; i4++) {
            if (array[i4] === el) {
              return i4;
            }
          }
          return -1;
        }
        var emptyImageUrl = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
        function getPrefixed(name) {
          return window["webkit" + name] || window["moz" + name] || window["ms" + name];
        }
        var lastTime = 0;
        function timeoutDefer(fn) {
          var time = +/* @__PURE__ */ new Date(), timeToCall = Math.max(0, 16 - (time - lastTime));
          lastTime = time + timeToCall;
          return window.setTimeout(fn, timeToCall);
        }
        var requestFn = window.requestAnimationFrame || getPrefixed("RequestAnimationFrame") || timeoutDefer;
        var cancelFn = window.cancelAnimationFrame || getPrefixed("CancelAnimationFrame") || getPrefixed("CancelRequestAnimationFrame") || function(id) {
          window.clearTimeout(id);
        };
        function requestAnimFrame(fn, context, immediate) {
          if (immediate && requestFn === timeoutDefer) {
            fn.call(context);
          } else {
            return requestFn.call(window, bind(fn, context));
          }
        }
        function cancelAnimFrame(id) {
          if (id) {
            cancelFn.call(window, id);
          }
        }
        var Util = {
          __proto__: null,
          extend,
          create: create$2,
          bind,
          get lastId() {
            return lastId;
          },
          stamp,
          throttle,
          wrapNum,
          falseFn,
          formatNum,
          trim,
          splitWords,
          setOptions,
          getParamString,
          template,
          isArray,
          indexOf,
          emptyImageUrl,
          requestFn,
          cancelFn,
          requestAnimFrame,
          cancelAnimFrame
        };
        function Class() {
        }
        Class.extend = function(props) {
          var NewClass = function() {
            setOptions(this);
            if (this.initialize) {
              this.initialize.apply(this, arguments);
            }
            this.callInitHooks();
          };
          var parentProto = NewClass.__super__ = this.prototype;
          var proto = create$2(parentProto);
          proto.constructor = NewClass;
          NewClass.prototype = proto;
          for (var i4 in this) {
            if (Object.prototype.hasOwnProperty.call(this, i4) && i4 !== "prototype" && i4 !== "__super__") {
              NewClass[i4] = this[i4];
            }
          }
          if (props.statics) {
            extend(NewClass, props.statics);
          }
          if (props.includes) {
            checkDeprecatedMixinEvents(props.includes);
            extend.apply(null, [proto].concat(props.includes));
          }
          extend(proto, props);
          delete proto.statics;
          delete proto.includes;
          if (proto.options) {
            proto.options = parentProto.options ? create$2(parentProto.options) : {};
            extend(proto.options, props.options);
          }
          proto._initHooks = [];
          proto.callInitHooks = function() {
            if (this._initHooksCalled) {
              return;
            }
            if (parentProto.callInitHooks) {
              parentProto.callInitHooks.call(this);
            }
            this._initHooksCalled = true;
            for (var i5 = 0, len = proto._initHooks.length; i5 < len; i5++) {
              proto._initHooks[i5].call(this);
            }
          };
          return NewClass;
        };
        Class.include = function(props) {
          var parentOptions = this.prototype.options;
          extend(this.prototype, props);
          if (props.options) {
            this.prototype.options = parentOptions;
            this.mergeOptions(props.options);
          }
          return this;
        };
        Class.mergeOptions = function(options) {
          extend(this.prototype.options, options);
          return this;
        };
        Class.addInitHook = function(fn) {
          var args = Array.prototype.slice.call(arguments, 1);
          var init = typeof fn === "function" ? fn : function() {
            this[fn].apply(this, args);
          };
          this.prototype._initHooks = this.prototype._initHooks || [];
          this.prototype._initHooks.push(init);
          return this;
        };
        function checkDeprecatedMixinEvents(includes) {
          if (typeof L === "undefined" || !L || !L.Mixin) {
            return;
          }
          includes = isArray(includes) ? includes : [includes];
          for (var i4 = 0; i4 < includes.length; i4++) {
            if (includes[i4] === L.Mixin.Events) {
              console.warn("Deprecated include of L.Mixin.Events: this property will be removed in future releases, please inherit from L.Evented instead.", new Error().stack);
            }
          }
        }
        var Events = {
          /* @method on(type: String, fn: Function, context?: Object): this
           * Adds a listener function (`fn`) to a particular event type of the object. You can optionally specify the context of the listener (object the this keyword will point to). You can also pass several space-separated types (e.g. `'click dblclick'`).
           *
           * @alternative
           * @method on(eventMap: Object): this
           * Adds a set of type/listener pairs, e.g. `{click: onClick, mousemove: onMouseMove}`
           */
          on: function(types, fn, context) {
            if (typeof types === "object") {
              for (var type in types) {
                this._on(type, types[type], fn);
              }
            } else {
              types = splitWords(types);
              for (var i4 = 0, len = types.length; i4 < len; i4++) {
                this._on(types[i4], fn, context);
              }
            }
            return this;
          },
          /* @method off(type: String, fn?: Function, context?: Object): this
           * Removes a previously added listener function. If no function is specified, it will remove all the listeners of that particular event from the object. Note that if you passed a custom context to `on`, you must pass the same context to `off` in order to remove the listener.
           *
           * @alternative
           * @method off(eventMap: Object): this
           * Removes a set of type/listener pairs.
           *
           * @alternative
           * @method off: this
           * Removes all listeners to all events on the object. This includes implicitly attached events.
           */
          off: function(types, fn, context) {
            if (!arguments.length) {
              delete this._events;
            } else if (typeof types === "object") {
              for (var type in types) {
                this._off(type, types[type], fn);
              }
            } else {
              types = splitWords(types);
              var removeAll = arguments.length === 1;
              for (var i4 = 0, len = types.length; i4 < len; i4++) {
                if (removeAll) {
                  this._off(types[i4]);
                } else {
                  this._off(types[i4], fn, context);
                }
              }
            }
            return this;
          },
          // attach listener (without syntactic sugar now)
          _on: function(type, fn, context, _once) {
            if (typeof fn !== "function") {
              console.warn("wrong listener type: " + typeof fn);
              return;
            }
            if (this._listens(type, fn, context) !== false) {
              return;
            }
            if (context === this) {
              context = void 0;
            }
            var newListener = { fn, ctx: context };
            if (_once) {
              newListener.once = true;
            }
            this._events = this._events || {};
            this._events[type] = this._events[type] || [];
            this._events[type].push(newListener);
          },
          _off: function(type, fn, context) {
            var listeners, i4, len;
            if (!this._events) {
              return;
            }
            listeners = this._events[type];
            if (!listeners) {
              return;
            }
            if (arguments.length === 1) {
              if (this._firingCount) {
                for (i4 = 0, len = listeners.length; i4 < len; i4++) {
                  listeners[i4].fn = falseFn;
                }
              }
              delete this._events[type];
              return;
            }
            if (typeof fn !== "function") {
              console.warn("wrong listener type: " + typeof fn);
              return;
            }
            var index2 = this._listens(type, fn, context);
            if (index2 !== false) {
              var listener = listeners[index2];
              if (this._firingCount) {
                listener.fn = falseFn;
                this._events[type] = listeners = listeners.slice();
              }
              listeners.splice(index2, 1);
            }
          },
          // @method fire(type: String, data?: Object, propagate?: Boolean): this
          // Fires an event of the specified type. You can optionally provide a data
          // object — the first argument of the listener function will contain its
          // properties. The event can optionally be propagated to event parents.
          fire: function(type, data, propagate) {
            if (!this.listens(type, propagate)) {
              return this;
            }
            var event = extend({}, data, {
              type,
              target: this,
              sourceTarget: data && data.sourceTarget || this
            });
            if (this._events) {
              var listeners = this._events[type];
              if (listeners) {
                this._firingCount = this._firingCount + 1 || 1;
                for (var i4 = 0, len = listeners.length; i4 < len; i4++) {
                  var l3 = listeners[i4];
                  var fn = l3.fn;
                  if (l3.once) {
                    this.off(type, fn, l3.ctx);
                  }
                  fn.call(l3.ctx || this, event);
                }
                this._firingCount--;
              }
            }
            if (propagate) {
              this._propagateEvent(event);
            }
            return this;
          },
          // @method listens(type: String, propagate?: Boolean): Boolean
          // @method listens(type: String, fn: Function, context?: Object, propagate?: Boolean): Boolean
          // Returns `true` if a particular event type has any listeners attached to it.
          // The verification can optionally be propagated, it will return `true` if parents have the listener attached to it.
          listens: function(type, fn, context, propagate) {
            if (typeof type !== "string") {
              console.warn('"string" type argument expected');
            }
            var _fn = fn;
            if (typeof fn !== "function") {
              propagate = !!fn;
              _fn = void 0;
              context = void 0;
            }
            var listeners = this._events && this._events[type];
            if (listeners && listeners.length) {
              if (this._listens(type, _fn, context) !== false) {
                return true;
              }
            }
            if (propagate) {
              for (var id in this._eventParents) {
                if (this._eventParents[id].listens(type, fn, context, propagate)) {
                  return true;
                }
              }
            }
            return false;
          },
          // returns the index (number) or false
          _listens: function(type, fn, context) {
            if (!this._events) {
              return false;
            }
            var listeners = this._events[type] || [];
            if (!fn) {
              return !!listeners.length;
            }
            if (context === this) {
              context = void 0;
            }
            for (var i4 = 0, len = listeners.length; i4 < len; i4++) {
              if (listeners[i4].fn === fn && listeners[i4].ctx === context) {
                return i4;
              }
            }
            return false;
          },
          // @method once(…): this
          // Behaves as [`on(…)`](#evented-on), except the listener will only get fired once and then removed.
          once: function(types, fn, context) {
            if (typeof types === "object") {
              for (var type in types) {
                this._on(type, types[type], fn, true);
              }
            } else {
              types = splitWords(types);
              for (var i4 = 0, len = types.length; i4 < len; i4++) {
                this._on(types[i4], fn, context, true);
              }
            }
            return this;
          },
          // @method addEventParent(obj: Evented): this
          // Adds an event parent - an `Evented` that will receive propagated events
          addEventParent: function(obj) {
            this._eventParents = this._eventParents || {};
            this._eventParents[stamp(obj)] = obj;
            return this;
          },
          // @method removeEventParent(obj: Evented): this
          // Removes an event parent, so it will stop receiving propagated events
          removeEventParent: function(obj) {
            if (this._eventParents) {
              delete this._eventParents[stamp(obj)];
            }
            return this;
          },
          _propagateEvent: function(e3) {
            for (var id in this._eventParents) {
              this._eventParents[id].fire(e3.type, extend({
                layer: e3.target,
                propagatedFrom: e3.target
              }, e3), true);
            }
          }
        };
        Events.addEventListener = Events.on;
        Events.removeEventListener = Events.clearAllEventListeners = Events.off;
        Events.addOneTimeEventListener = Events.once;
        Events.fireEvent = Events.fire;
        Events.hasEventListeners = Events.listens;
        var Evented = Class.extend(Events);
        function Point(x2, y3, round) {
          this.x = round ? Math.round(x2) : x2;
          this.y = round ? Math.round(y3) : y3;
        }
        var trunc = Math.trunc || function(v3) {
          return v3 > 0 ? Math.floor(v3) : Math.ceil(v3);
        };
        Point.prototype = {
          // @method clone(): Point
          // Returns a copy of the current point.
          clone: function() {
            return new Point(this.x, this.y);
          },
          // @method add(otherPoint: Point): Point
          // Returns the result of addition of the current and the given points.
          add: function(point) {
            return this.clone()._add(toPoint(point));
          },
          _add: function(point) {
            this.x += point.x;
            this.y += point.y;
            return this;
          },
          // @method subtract(otherPoint: Point): Point
          // Returns the result of subtraction of the given point from the current.
          subtract: function(point) {
            return this.clone()._subtract(toPoint(point));
          },
          _subtract: function(point) {
            this.x -= point.x;
            this.y -= point.y;
            return this;
          },
          // @method divideBy(num: Number): Point
          // Returns the result of division of the current point by the given number.
          divideBy: function(num) {
            return this.clone()._divideBy(num);
          },
          _divideBy: function(num) {
            this.x /= num;
            this.y /= num;
            return this;
          },
          // @method multiplyBy(num: Number): Point
          // Returns the result of multiplication of the current point by the given number.
          multiplyBy: function(num) {
            return this.clone()._multiplyBy(num);
          },
          _multiplyBy: function(num) {
            this.x *= num;
            this.y *= num;
            return this;
          },
          // @method scaleBy(scale: Point): Point
          // Multiply each coordinate of the current point by each coordinate of
          // `scale`. In linear algebra terms, multiply the point by the
          // [scaling matrix](https://en.wikipedia.org/wiki/Scaling_%28geometry%29#Matrix_representation)
          // defined by `scale`.
          scaleBy: function(point) {
            return new Point(this.x * point.x, this.y * point.y);
          },
          // @method unscaleBy(scale: Point): Point
          // Inverse of `scaleBy`. Divide each coordinate of the current point by
          // each coordinate of `scale`.
          unscaleBy: function(point) {
            return new Point(this.x / point.x, this.y / point.y);
          },
          // @method round(): Point
          // Returns a copy of the current point with rounded coordinates.
          round: function() {
            return this.clone()._round();
          },
          _round: function() {
            this.x = Math.round(this.x);
            this.y = Math.round(this.y);
            return this;
          },
          // @method floor(): Point
          // Returns a copy of the current point with floored coordinates (rounded down).
          floor: function() {
            return this.clone()._floor();
          },
          _floor: function() {
            this.x = Math.floor(this.x);
            this.y = Math.floor(this.y);
            return this;
          },
          // @method ceil(): Point
          // Returns a copy of the current point with ceiled coordinates (rounded up).
          ceil: function() {
            return this.clone()._ceil();
          },
          _ceil: function() {
            this.x = Math.ceil(this.x);
            this.y = Math.ceil(this.y);
            return this;
          },
          // @method trunc(): Point
          // Returns a copy of the current point with truncated coordinates (rounded towards zero).
          trunc: function() {
            return this.clone()._trunc();
          },
          _trunc: function() {
            this.x = trunc(this.x);
            this.y = trunc(this.y);
            return this;
          },
          // @method distanceTo(otherPoint: Point): Number
          // Returns the cartesian distance between the current and the given points.
          distanceTo: function(point) {
            point = toPoint(point);
            var x2 = point.x - this.x, y3 = point.y - this.y;
            return Math.sqrt(x2 * x2 + y3 * y3);
          },
          // @method equals(otherPoint: Point): Boolean
          // Returns `true` if the given point has the same coordinates.
          equals: function(point) {
            point = toPoint(point);
            return point.x === this.x && point.y === this.y;
          },
          // @method contains(otherPoint: Point): Boolean
          // Returns `true` if both coordinates of the given point are less than the corresponding current point coordinates (in absolute values).
          contains: function(point) {
            point = toPoint(point);
            return Math.abs(point.x) <= Math.abs(this.x) && Math.abs(point.y) <= Math.abs(this.y);
          },
          // @method toString(): String
          // Returns a string representation of the point for debugging purposes.
          toString: function() {
            return "Point(" + formatNum(this.x) + ", " + formatNum(this.y) + ")";
          }
        };
        function toPoint(x2, y3, round) {
          if (x2 instanceof Point) {
            return x2;
          }
          if (isArray(x2)) {
            return new Point(x2[0], x2[1]);
          }
          if (x2 === void 0 || x2 === null) {
            return x2;
          }
          if (typeof x2 === "object" && "x" in x2 && "y" in x2) {
            return new Point(x2.x, x2.y);
          }
          return new Point(x2, y3, round);
        }
        function Bounds(a3, b2) {
          if (!a3) {
            return;
          }
          var points = b2 ? [a3, b2] : a3;
          for (var i4 = 0, len = points.length; i4 < len; i4++) {
            this.extend(points[i4]);
          }
        }
        Bounds.prototype = {
          // @method extend(point: Point): this
          // Extends the bounds to contain the given point.
          // @alternative
          // @method extend(otherBounds: Bounds): this
          // Extend the bounds to contain the given bounds
          extend: function(obj) {
            var min2, max2;
            if (!obj) {
              return this;
            }
            if (obj instanceof Point || typeof obj[0] === "number" || "x" in obj) {
              min2 = max2 = toPoint(obj);
            } else {
              obj = toBounds(obj);
              min2 = obj.min;
              max2 = obj.max;
              if (!min2 || !max2) {
                return this;
              }
            }
            if (!this.min && !this.max) {
              this.min = min2.clone();
              this.max = max2.clone();
            } else {
              this.min.x = Math.min(min2.x, this.min.x);
              this.max.x = Math.max(max2.x, this.max.x);
              this.min.y = Math.min(min2.y, this.min.y);
              this.max.y = Math.max(max2.y, this.max.y);
            }
            return this;
          },
          // @method getCenter(round?: Boolean): Point
          // Returns the center point of the bounds.
          getCenter: function(round) {
            return toPoint(
              (this.min.x + this.max.x) / 2,
              (this.min.y + this.max.y) / 2,
              round
            );
          },
          // @method getBottomLeft(): Point
          // Returns the bottom-left point of the bounds.
          getBottomLeft: function() {
            return toPoint(this.min.x, this.max.y);
          },
          // @method getTopRight(): Point
          // Returns the top-right point of the bounds.
          getTopRight: function() {
            return toPoint(this.max.x, this.min.y);
          },
          // @method getTopLeft(): Point
          // Returns the top-left point of the bounds (i.e. [`this.min`](#bounds-min)).
          getTopLeft: function() {
            return this.min;
          },
          // @method getBottomRight(): Point
          // Returns the bottom-right point of the bounds (i.e. [`this.max`](#bounds-max)).
          getBottomRight: function() {
            return this.max;
          },
          // @method getSize(): Point
          // Returns the size of the given bounds
          getSize: function() {
            return this.max.subtract(this.min);
          },
          // @method contains(otherBounds: Bounds): Boolean
          // Returns `true` if the rectangle contains the given one.
          // @alternative
          // @method contains(point: Point): Boolean
          // Returns `true` if the rectangle contains the given point.
          contains: function(obj) {
            var min, max;
            if (typeof obj[0] === "number" || obj instanceof Point) {
              obj = toPoint(obj);
            } else {
              obj = toBounds(obj);
            }
            if (obj instanceof Bounds) {
              min = obj.min;
              max = obj.max;
            } else {
              min = max = obj;
            }
            return min.x >= this.min.x && max.x <= this.max.x && min.y >= this.min.y && max.y <= this.max.y;
          },
          // @method intersects(otherBounds: Bounds): Boolean
          // Returns `true` if the rectangle intersects the given bounds. Two bounds
          // intersect if they have at least one point in common.
          intersects: function(bounds) {
            bounds = toBounds(bounds);
            var min = this.min, max = this.max, min2 = bounds.min, max2 = bounds.max, xIntersects = max2.x >= min.x && min2.x <= max.x, yIntersects = max2.y >= min.y && min2.y <= max.y;
            return xIntersects && yIntersects;
          },
          // @method overlaps(otherBounds: Bounds): Boolean
          // Returns `true` if the rectangle overlaps the given bounds. Two bounds
          // overlap if their intersection is an area.
          overlaps: function(bounds) {
            bounds = toBounds(bounds);
            var min = this.min, max = this.max, min2 = bounds.min, max2 = bounds.max, xOverlaps = max2.x > min.x && min2.x < max.x, yOverlaps = max2.y > min.y && min2.y < max.y;
            return xOverlaps && yOverlaps;
          },
          // @method isValid(): Boolean
          // Returns `true` if the bounds are properly initialized.
          isValid: function() {
            return !!(this.min && this.max);
          },
          // @method pad(bufferRatio: Number): Bounds
          // Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
          // For example, a ratio of 0.5 extends the bounds by 50% in each direction.
          // Negative values will retract the bounds.
          pad: function(bufferRatio) {
            var min = this.min, max = this.max, heightBuffer = Math.abs(min.x - max.x) * bufferRatio, widthBuffer = Math.abs(min.y - max.y) * bufferRatio;
            return toBounds(
              toPoint(min.x - heightBuffer, min.y - widthBuffer),
              toPoint(max.x + heightBuffer, max.y + widthBuffer)
            );
          },
          // @method equals(otherBounds: Bounds): Boolean
          // Returns `true` if the rectangle is equivalent to the given bounds.
          equals: function(bounds) {
            if (!bounds) {
              return false;
            }
            bounds = toBounds(bounds);
            return this.min.equals(bounds.getTopLeft()) && this.max.equals(bounds.getBottomRight());
          }
        };
        function toBounds(a3, b2) {
          if (!a3 || a3 instanceof Bounds) {
            return a3;
          }
          return new Bounds(a3, b2);
        }
        function LatLngBounds(corner1, corner2) {
          if (!corner1) {
            return;
          }
          var latlngs = corner2 ? [corner1, corner2] : corner1;
          for (var i4 = 0, len = latlngs.length; i4 < len; i4++) {
            this.extend(latlngs[i4]);
          }
        }
        LatLngBounds.prototype = {
          // @method extend(latlng: LatLng): this
          // Extend the bounds to contain the given point
          // @alternative
          // @method extend(otherBounds: LatLngBounds): this
          // Extend the bounds to contain the given bounds
          extend: function(obj) {
            var sw = this._southWest, ne = this._northEast, sw2, ne2;
            if (obj instanceof LatLng) {
              sw2 = obj;
              ne2 = obj;
            } else if (obj instanceof LatLngBounds) {
              sw2 = obj._southWest;
              ne2 = obj._northEast;
              if (!sw2 || !ne2) {
                return this;
              }
            } else {
              return obj ? this.extend(toLatLng(obj) || toLatLngBounds(obj)) : this;
            }
            if (!sw && !ne) {
              this._southWest = new LatLng(sw2.lat, sw2.lng);
              this._northEast = new LatLng(ne2.lat, ne2.lng);
            } else {
              sw.lat = Math.min(sw2.lat, sw.lat);
              sw.lng = Math.min(sw2.lng, sw.lng);
              ne.lat = Math.max(ne2.lat, ne.lat);
              ne.lng = Math.max(ne2.lng, ne.lng);
            }
            return this;
          },
          // @method pad(bufferRatio: Number): LatLngBounds
          // Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
          // For example, a ratio of 0.5 extends the bounds by 50% in each direction.
          // Negative values will retract the bounds.
          pad: function(bufferRatio) {
            var sw = this._southWest, ne = this._northEast, heightBuffer = Math.abs(sw.lat - ne.lat) * bufferRatio, widthBuffer = Math.abs(sw.lng - ne.lng) * bufferRatio;
            return new LatLngBounds(
              new LatLng(sw.lat - heightBuffer, sw.lng - widthBuffer),
              new LatLng(ne.lat + heightBuffer, ne.lng + widthBuffer)
            );
          },
          // @method getCenter(): LatLng
          // Returns the center point of the bounds.
          getCenter: function() {
            return new LatLng(
              (this._southWest.lat + this._northEast.lat) / 2,
              (this._southWest.lng + this._northEast.lng) / 2
            );
          },
          // @method getSouthWest(): LatLng
          // Returns the south-west point of the bounds.
          getSouthWest: function() {
            return this._southWest;
          },
          // @method getNorthEast(): LatLng
          // Returns the north-east point of the bounds.
          getNorthEast: function() {
            return this._northEast;
          },
          // @method getNorthWest(): LatLng
          // Returns the north-west point of the bounds.
          getNorthWest: function() {
            return new LatLng(this.getNorth(), this.getWest());
          },
          // @method getSouthEast(): LatLng
          // Returns the south-east point of the bounds.
          getSouthEast: function() {
            return new LatLng(this.getSouth(), this.getEast());
          },
          // @method getWest(): Number
          // Returns the west longitude of the bounds
          getWest: function() {
            return this._southWest.lng;
          },
          // @method getSouth(): Number
          // Returns the south latitude of the bounds
          getSouth: function() {
            return this._southWest.lat;
          },
          // @method getEast(): Number
          // Returns the east longitude of the bounds
          getEast: function() {
            return this._northEast.lng;
          },
          // @method getNorth(): Number
          // Returns the north latitude of the bounds
          getNorth: function() {
            return this._northEast.lat;
          },
          // @method contains(otherBounds: LatLngBounds): Boolean
          // Returns `true` if the rectangle contains the given one.
          // @alternative
          // @method contains (latlng: LatLng): Boolean
          // Returns `true` if the rectangle contains the given point.
          contains: function(obj) {
            if (typeof obj[0] === "number" || obj instanceof LatLng || "lat" in obj) {
              obj = toLatLng(obj);
            } else {
              obj = toLatLngBounds(obj);
            }
            var sw = this._southWest, ne = this._northEast, sw2, ne2;
            if (obj instanceof LatLngBounds) {
              sw2 = obj.getSouthWest();
              ne2 = obj.getNorthEast();
            } else {
              sw2 = ne2 = obj;
            }
            return sw2.lat >= sw.lat && ne2.lat <= ne.lat && sw2.lng >= sw.lng && ne2.lng <= ne.lng;
          },
          // @method intersects(otherBounds: LatLngBounds): Boolean
          // Returns `true` if the rectangle intersects the given bounds. Two bounds intersect if they have at least one point in common.
          intersects: function(bounds) {
            bounds = toLatLngBounds(bounds);
            var sw = this._southWest, ne = this._northEast, sw2 = bounds.getSouthWest(), ne2 = bounds.getNorthEast(), latIntersects = ne2.lat >= sw.lat && sw2.lat <= ne.lat, lngIntersects = ne2.lng >= sw.lng && sw2.lng <= ne.lng;
            return latIntersects && lngIntersects;
          },
          // @method overlaps(otherBounds: LatLngBounds): Boolean
          // Returns `true` if the rectangle overlaps the given bounds. Two bounds overlap if their intersection is an area.
          overlaps: function(bounds) {
            bounds = toLatLngBounds(bounds);
            var sw = this._southWest, ne = this._northEast, sw2 = bounds.getSouthWest(), ne2 = bounds.getNorthEast(), latOverlaps = ne2.lat > sw.lat && sw2.lat < ne.lat, lngOverlaps = ne2.lng > sw.lng && sw2.lng < ne.lng;
            return latOverlaps && lngOverlaps;
          },
          // @method toBBoxString(): String
          // Returns a string with bounding box coordinates in a 'southwest_lng,southwest_lat,northeast_lng,northeast_lat' format. Useful for sending requests to web services that return geo data.
          toBBoxString: function() {
            return [this.getWest(), this.getSouth(), this.getEast(), this.getNorth()].join(",");
          },
          // @method equals(otherBounds: LatLngBounds, maxMargin?: Number): Boolean
          // Returns `true` if the rectangle is equivalent (within a small margin of error) to the given bounds. The margin of error can be overridden by setting `maxMargin` to a small number.
          equals: function(bounds, maxMargin) {
            if (!bounds) {
              return false;
            }
            bounds = toLatLngBounds(bounds);
            return this._southWest.equals(bounds.getSouthWest(), maxMargin) && this._northEast.equals(bounds.getNorthEast(), maxMargin);
          },
          // @method isValid(): Boolean
          // Returns `true` if the bounds are properly initialized.
          isValid: function() {
            return !!(this._southWest && this._northEast);
          }
        };
        function toLatLngBounds(a3, b2) {
          if (a3 instanceof LatLngBounds) {
            return a3;
          }
          return new LatLngBounds(a3, b2);
        }
        function LatLng(lat, lng, alt) {
          if (isNaN(lat) || isNaN(lng)) {
            throw new Error("Invalid LatLng object: (" + lat + ", " + lng + ")");
          }
          this.lat = +lat;
          this.lng = +lng;
          if (alt !== void 0) {
            this.alt = +alt;
          }
        }
        LatLng.prototype = {
          // @method equals(otherLatLng: LatLng, maxMargin?: Number): Boolean
          // Returns `true` if the given `LatLng` point is at the same position (within a small margin of error). The margin of error can be overridden by setting `maxMargin` to a small number.
          equals: function(obj, maxMargin) {
            if (!obj) {
              return false;
            }
            obj = toLatLng(obj);
            var margin = Math.max(
              Math.abs(this.lat - obj.lat),
              Math.abs(this.lng - obj.lng)
            );
            return margin <= (maxMargin === void 0 ? 1e-9 : maxMargin);
          },
          // @method toString(): String
          // Returns a string representation of the point (for debugging purposes).
          toString: function(precision) {
            return "LatLng(" + formatNum(this.lat, precision) + ", " + formatNum(this.lng, precision) + ")";
          },
          // @method distanceTo(otherLatLng: LatLng): Number
          // Returns the distance (in meters) to the given `LatLng` calculated using the [Spherical Law of Cosines](https://en.wikipedia.org/wiki/Spherical_law_of_cosines).
          distanceTo: function(other) {
            return Earth.distance(this, toLatLng(other));
          },
          // @method wrap(): LatLng
          // Returns a new `LatLng` object with the longitude wrapped so it's always between -180 and +180 degrees.
          wrap: function() {
            return Earth.wrapLatLng(this);
          },
          // @method toBounds(sizeInMeters: Number): LatLngBounds
          // Returns a new `LatLngBounds` object in which each boundary is `sizeInMeters/2` meters apart from the `LatLng`.
          toBounds: function(sizeInMeters) {
            var latAccuracy = 180 * sizeInMeters / 40075017, lngAccuracy = latAccuracy / Math.cos(Math.PI / 180 * this.lat);
            return toLatLngBounds(
              [this.lat - latAccuracy, this.lng - lngAccuracy],
              [this.lat + latAccuracy, this.lng + lngAccuracy]
            );
          },
          clone: function() {
            return new LatLng(this.lat, this.lng, this.alt);
          }
        };
        function toLatLng(a3, b2, c3) {
          if (a3 instanceof LatLng) {
            return a3;
          }
          if (isArray(a3) && typeof a3[0] !== "object") {
            if (a3.length === 3) {
              return new LatLng(a3[0], a3[1], a3[2]);
            }
            if (a3.length === 2) {
              return new LatLng(a3[0], a3[1]);
            }
            return null;
          }
          if (a3 === void 0 || a3 === null) {
            return a3;
          }
          if (typeof a3 === "object" && "lat" in a3) {
            return new LatLng(a3.lat, "lng" in a3 ? a3.lng : a3.lon, a3.alt);
          }
          if (b2 === void 0) {
            return null;
          }
          return new LatLng(a3, b2, c3);
        }
        var CRS = {
          // @method latLngToPoint(latlng: LatLng, zoom: Number): Point
          // Projects geographical coordinates into pixel coordinates for a given zoom.
          latLngToPoint: function(latlng, zoom2) {
            var projectedPoint = this.projection.project(latlng), scale2 = this.scale(zoom2);
            return this.transformation._transform(projectedPoint, scale2);
          },
          // @method pointToLatLng(point: Point, zoom: Number): LatLng
          // The inverse of `latLngToPoint`. Projects pixel coordinates on a given
          // zoom into geographical coordinates.
          pointToLatLng: function(point, zoom2) {
            var scale2 = this.scale(zoom2), untransformedPoint = this.transformation.untransform(point, scale2);
            return this.projection.unproject(untransformedPoint);
          },
          // @method project(latlng: LatLng): Point
          // Projects geographical coordinates into coordinates in units accepted for
          // this CRS (e.g. meters for EPSG:3857, for passing it to WMS services).
          project: function(latlng) {
            return this.projection.project(latlng);
          },
          // @method unproject(point: Point): LatLng
          // Given a projected coordinate returns the corresponding LatLng.
          // The inverse of `project`.
          unproject: function(point) {
            return this.projection.unproject(point);
          },
          // @method scale(zoom: Number): Number
          // Returns the scale used when transforming projected coordinates into
          // pixel coordinates for a particular zoom. For example, it returns
          // `256 * 2^zoom` for Mercator-based CRS.
          scale: function(zoom2) {
            return 256 * Math.pow(2, zoom2);
          },
          // @method zoom(scale: Number): Number
          // Inverse of `scale()`, returns the zoom level corresponding to a scale
          // factor of `scale`.
          zoom: function(scale2) {
            return Math.log(scale2 / 256) / Math.LN2;
          },
          // @method getProjectedBounds(zoom: Number): Bounds
          // Returns the projection's bounds scaled and transformed for the provided `zoom`.
          getProjectedBounds: function(zoom2) {
            if (this.infinite) {
              return null;
            }
            var b2 = this.projection.bounds, s3 = this.scale(zoom2), min = this.transformation.transform(b2.min, s3), max = this.transformation.transform(b2.max, s3);
            return new Bounds(min, max);
          },
          // @method distance(latlng1: LatLng, latlng2: LatLng): Number
          // Returns the distance between two geographical coordinates.
          // @property code: String
          // Standard code name of the CRS passed into WMS services (e.g. `'EPSG:3857'`)
          //
          // @property wrapLng: Number[]
          // An array of two numbers defining whether the longitude (horizontal) coordinate
          // axis wraps around a given range and how. Defaults to `[-180, 180]` in most
          // geographical CRSs. If `undefined`, the longitude axis does not wrap around.
          //
          // @property wrapLat: Number[]
          // Like `wrapLng`, but for the latitude (vertical) axis.
          // wrapLng: [min, max],
          // wrapLat: [min, max],
          // @property infinite: Boolean
          // If true, the coordinate space will be unbounded (infinite in both axes)
          infinite: false,
          // @method wrapLatLng(latlng: LatLng): LatLng
          // Returns a `LatLng` where lat and lng has been wrapped according to the
          // CRS's `wrapLat` and `wrapLng` properties, if they are outside the CRS's bounds.
          wrapLatLng: function(latlng) {
            var lng = this.wrapLng ? wrapNum(latlng.lng, this.wrapLng, true) : latlng.lng, lat = this.wrapLat ? wrapNum(latlng.lat, this.wrapLat, true) : latlng.lat, alt = latlng.alt;
            return new LatLng(lat, lng, alt);
          },
          // @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
          // Returns a `LatLngBounds` with the same size as the given one, ensuring
          // that its center is within the CRS's bounds.
          // Only accepts actual `L.LatLngBounds` instances, not arrays.
          wrapLatLngBounds: function(bounds) {
            var center = bounds.getCenter(), newCenter = this.wrapLatLng(center), latShift = center.lat - newCenter.lat, lngShift = center.lng - newCenter.lng;
            if (latShift === 0 && lngShift === 0) {
              return bounds;
            }
            var sw = bounds.getSouthWest(), ne = bounds.getNorthEast(), newSw = new LatLng(sw.lat - latShift, sw.lng - lngShift), newNe = new LatLng(ne.lat - latShift, ne.lng - lngShift);
            return new LatLngBounds(newSw, newNe);
          }
        };
        var Earth = extend({}, CRS, {
          wrapLng: [-180, 180],
          // Mean Earth Radius, as recommended for use by
          // the International Union of Geodesy and Geophysics,
          // see https://rosettacode.org/wiki/Haversine_formula
          R: 6371e3,
          // distance between two geographical points using spherical law of cosines approximation
          distance: function(latlng1, latlng2) {
            var rad = Math.PI / 180, lat1 = latlng1.lat * rad, lat2 = latlng2.lat * rad, sinDLat = Math.sin((latlng2.lat - latlng1.lat) * rad / 2), sinDLon = Math.sin((latlng2.lng - latlng1.lng) * rad / 2), a3 = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon, c3 = 2 * Math.atan2(Math.sqrt(a3), Math.sqrt(1 - a3));
            return this.R * c3;
          }
        });
        var earthRadius = 6378137;
        var SphericalMercator = {
          R: earthRadius,
          MAX_LATITUDE: 85.0511287798,
          project: function(latlng) {
            var d3 = Math.PI / 180, max = this.MAX_LATITUDE, lat = Math.max(Math.min(max, latlng.lat), -max), sin = Math.sin(lat * d3);
            return new Point(
              this.R * latlng.lng * d3,
              this.R * Math.log((1 + sin) / (1 - sin)) / 2
            );
          },
          unproject: function(point) {
            var d3 = 180 / Math.PI;
            return new LatLng(
              (2 * Math.atan(Math.exp(point.y / this.R)) - Math.PI / 2) * d3,
              point.x * d3 / this.R
            );
          },
          bounds: function() {
            var d3 = earthRadius * Math.PI;
            return new Bounds([-d3, -d3], [d3, d3]);
          }()
        };
        function Transformation(a3, b2, c3, d3) {
          if (isArray(a3)) {
            this._a = a3[0];
            this._b = a3[1];
            this._c = a3[2];
            this._d = a3[3];
            return;
          }
          this._a = a3;
          this._b = b2;
          this._c = c3;
          this._d = d3;
        }
        Transformation.prototype = {
          // @method transform(point: Point, scale?: Number): Point
          // Returns a transformed point, optionally multiplied by the given scale.
          // Only accepts actual `L.Point` instances, not arrays.
          transform: function(point, scale2) {
            return this._transform(point.clone(), scale2);
          },
          // destructive transform (faster)
          _transform: function(point, scale2) {
            scale2 = scale2 || 1;
            point.x = scale2 * (this._a * point.x + this._b);
            point.y = scale2 * (this._c * point.y + this._d);
            return point;
          },
          // @method untransform(point: Point, scale?: Number): Point
          // Returns the reverse transformation of the given point, optionally divided
          // by the given scale. Only accepts actual `L.Point` instances, not arrays.
          untransform: function(point, scale2) {
            scale2 = scale2 || 1;
            return new Point(
              (point.x / scale2 - this._b) / this._a,
              (point.y / scale2 - this._d) / this._c
            );
          }
        };
        function toTransformation(a3, b2, c3, d3) {
          return new Transformation(a3, b2, c3, d3);
        }
        var EPSG3857 = extend({}, Earth, {
          code: "EPSG:3857",
          projection: SphericalMercator,
          transformation: function() {
            var scale2 = 0.5 / (Math.PI * SphericalMercator.R);
            return toTransformation(scale2, 0.5, -scale2, 0.5);
          }()
        });
        var EPSG900913 = extend({}, EPSG3857, {
          code: "EPSG:900913"
        });
        function svgCreate(name) {
          return document.createElementNS("http://www.w3.org/2000/svg", name);
        }
        function pointsToPath(rings, closed) {
          var str = "", i4, j3, len, len2, points, p3;
          for (i4 = 0, len = rings.length; i4 < len; i4++) {
            points = rings[i4];
            for (j3 = 0, len2 = points.length; j3 < len2; j3++) {
              p3 = points[j3];
              str += (j3 ? "L" : "M") + p3.x + " " + p3.y;
            }
            str += closed ? Browser.svg ? "z" : "x" : "";
          }
          return str || "M0 0";
        }
        var style = document.documentElement.style;
        var ie = "ActiveXObject" in window;
        var ielt9 = ie && !document.addEventListener;
        var edge = "msLaunchUri" in navigator && !("documentMode" in document);
        var webkit = userAgentContains("webkit");
        var android = userAgentContains("android");
        var android23 = userAgentContains("android 2") || userAgentContains("android 3");
        var webkitVer = parseInt(/WebKit\/([0-9]+)|$/.exec(navigator.userAgent)[1], 10);
        var androidStock = android && userAgentContains("Google") && webkitVer < 537 && !("AudioNode" in window);
        var opera = !!window.opera;
        var chrome = !edge && userAgentContains("chrome");
        var gecko = userAgentContains("gecko") && !webkit && !opera && !ie;
        var safari = !chrome && userAgentContains("safari");
        var phantom = userAgentContains("phantom");
        var opera12 = "OTransition" in style;
        var win = navigator.platform.indexOf("Win") === 0;
        var ie3d = ie && "transition" in style;
        var webkit3d = "WebKitCSSMatrix" in window && "m11" in new window.WebKitCSSMatrix() && !android23;
        var gecko3d = "MozPerspective" in style;
        var any3d = !window.L_DISABLE_3D && (ie3d || webkit3d || gecko3d) && !opera12 && !phantom;
        var mobile = typeof orientation !== "undefined" || userAgentContains("mobile");
        var mobileWebkit = mobile && webkit;
        var mobileWebkit3d = mobile && webkit3d;
        var msPointer = !window.PointerEvent && window.MSPointerEvent;
        var pointer = !!(window.PointerEvent || msPointer);
        var touchNative = "ontouchstart" in window || !!window.TouchEvent;
        var touch = !window.L_NO_TOUCH && (touchNative || pointer);
        var mobileOpera = mobile && opera;
        var mobileGecko = mobile && gecko;
        var retina = (window.devicePixelRatio || window.screen.deviceXDPI / window.screen.logicalXDPI) > 1;
        var passiveEvents = function() {
          var supportsPassiveOption = false;
          try {
            var opts = Object.defineProperty({}, "passive", {
              get: function() {
                supportsPassiveOption = true;
              }
            });
            window.addEventListener("testPassiveEventSupport", falseFn, opts);
            window.removeEventListener("testPassiveEventSupport", falseFn, opts);
          } catch (e3) {
          }
          return supportsPassiveOption;
        }();
        var canvas$1 = function() {
          return !!document.createElement("canvas").getContext;
        }();
        var svg$1 = !!(document.createElementNS && svgCreate("svg").createSVGRect);
        var inlineSvg = !!svg$1 && function() {
          var div = document.createElement("div");
          div.innerHTML = "<svg/>";
          return (div.firstChild && div.firstChild.namespaceURI) === "http://www.w3.org/2000/svg";
        }();
        var vml = !svg$1 && function() {
          try {
            var div = document.createElement("div");
            div.innerHTML = '<v:shape adj="1"/>';
            var shape = div.firstChild;
            shape.style.behavior = "url(#default#VML)";
            return shape && typeof shape.adj === "object";
          } catch (e3) {
            return false;
          }
        }();
        var mac = navigator.platform.indexOf("Mac") === 0;
        var linux = navigator.platform.indexOf("Linux") === 0;
        function userAgentContains(str) {
          return navigator.userAgent.toLowerCase().indexOf(str) >= 0;
        }
        var Browser = {
          ie,
          ielt9,
          edge,
          webkit,
          android,
          android23,
          androidStock,
          opera,
          chrome,
          gecko,
          safari,
          phantom,
          opera12,
          win,
          ie3d,
          webkit3d,
          gecko3d,
          any3d,
          mobile,
          mobileWebkit,
          mobileWebkit3d,
          msPointer,
          pointer,
          touch,
          touchNative,
          mobileOpera,
          mobileGecko,
          retina,
          passiveEvents,
          canvas: canvas$1,
          svg: svg$1,
          vml,
          inlineSvg,
          mac,
          linux
        };
        var POINTER_DOWN = Browser.msPointer ? "MSPointerDown" : "pointerdown";
        var POINTER_MOVE = Browser.msPointer ? "MSPointerMove" : "pointermove";
        var POINTER_UP = Browser.msPointer ? "MSPointerUp" : "pointerup";
        var POINTER_CANCEL = Browser.msPointer ? "MSPointerCancel" : "pointercancel";
        var pEvent = {
          touchstart: POINTER_DOWN,
          touchmove: POINTER_MOVE,
          touchend: POINTER_UP,
          touchcancel: POINTER_CANCEL
        };
        var handle = {
          touchstart: _onPointerStart,
          touchmove: _handlePointer,
          touchend: _handlePointer,
          touchcancel: _handlePointer
        };
        var _pointers = {};
        var _pointerDocListener = false;
        function addPointerListener(obj, type, handler) {
          if (type === "touchstart") {
            _addPointerDocListener();
          }
          if (!handle[type]) {
            console.warn("wrong event specified:", type);
            return falseFn;
          }
          handler = handle[type].bind(this, handler);
          obj.addEventListener(pEvent[type], handler, false);
          return handler;
        }
        function removePointerListener(obj, type, handler) {
          if (!pEvent[type]) {
            console.warn("wrong event specified:", type);
            return;
          }
          obj.removeEventListener(pEvent[type], handler, false);
        }
        function _globalPointerDown(e3) {
          _pointers[e3.pointerId] = e3;
        }
        function _globalPointerMove(e3) {
          if (_pointers[e3.pointerId]) {
            _pointers[e3.pointerId] = e3;
          }
        }
        function _globalPointerUp(e3) {
          delete _pointers[e3.pointerId];
        }
        function _addPointerDocListener() {
          if (!_pointerDocListener) {
            document.addEventListener(POINTER_DOWN, _globalPointerDown, true);
            document.addEventListener(POINTER_MOVE, _globalPointerMove, true);
            document.addEventListener(POINTER_UP, _globalPointerUp, true);
            document.addEventListener(POINTER_CANCEL, _globalPointerUp, true);
            _pointerDocListener = true;
          }
        }
        function _handlePointer(handler, e3) {
          if (e3.pointerType === (e3.MSPOINTER_TYPE_MOUSE || "mouse")) {
            return;
          }
          e3.touches = [];
          for (var i4 in _pointers) {
            e3.touches.push(_pointers[i4]);
          }
          e3.changedTouches = [e3];
          handler(e3);
        }
        function _onPointerStart(handler, e3) {
          if (e3.MSPOINTER_TYPE_TOUCH && e3.pointerType === e3.MSPOINTER_TYPE_TOUCH) {
            preventDefault(e3);
          }
          _handlePointer(handler, e3);
        }
        function makeDblclick(event) {
          var newEvent = {}, prop, i4;
          for (i4 in event) {
            prop = event[i4];
            newEvent[i4] = prop && prop.bind ? prop.bind(event) : prop;
          }
          event = newEvent;
          newEvent.type = "dblclick";
          newEvent.detail = 2;
          newEvent.isTrusted = false;
          newEvent._simulated = true;
          return newEvent;
        }
        var delay = 200;
        function addDoubleTapListener(obj, handler) {
          obj.addEventListener("dblclick", handler);
          var last = 0, detail;
          function simDblclick(e3) {
            if (e3.detail !== 1) {
              detail = e3.detail;
              return;
            }
            if (e3.pointerType === "mouse" || e3.sourceCapabilities && !e3.sourceCapabilities.firesTouchEvents) {
              return;
            }
            var path = getPropagationPath(e3);
            if (path.some(function(el) {
              return el instanceof HTMLLabelElement && el.attributes.for;
            }) && !path.some(function(el) {
              return el instanceof HTMLInputElement || el instanceof HTMLSelectElement;
            })) {
              return;
            }
            var now = Date.now();
            if (now - last <= delay) {
              detail++;
              if (detail === 2) {
                handler(makeDblclick(e3));
              }
            } else {
              detail = 1;
            }
            last = now;
          }
          obj.addEventListener("click", simDblclick);
          return {
            dblclick: handler,
            simDblclick
          };
        }
        function removeDoubleTapListener(obj, handlers) {
          obj.removeEventListener("dblclick", handlers.dblclick);
          obj.removeEventListener("click", handlers.simDblclick);
        }
        var TRANSFORM = testProp(
          ["transform", "webkitTransform", "OTransform", "MozTransform", "msTransform"]
        );
        var TRANSITION = testProp(
          ["webkitTransition", "transition", "OTransition", "MozTransition", "msTransition"]
        );
        var TRANSITION_END = TRANSITION === "webkitTransition" || TRANSITION === "OTransition" ? TRANSITION + "End" : "transitionend";
        function get(id) {
          return typeof id === "string" ? document.getElementById(id) : id;
        }
        function getStyle(el, style2) {
          var value = el.style[style2] || el.currentStyle && el.currentStyle[style2];
          if ((!value || value === "auto") && document.defaultView) {
            var css = document.defaultView.getComputedStyle(el, null);
            value = css ? css[style2] : null;
          }
          return value === "auto" ? null : value;
        }
        function create$1(tagName, className, container) {
          var el = document.createElement(tagName);
          el.className = className || "";
          if (container) {
            container.appendChild(el);
          }
          return el;
        }
        function remove(el) {
          var parent = el.parentNode;
          if (parent) {
            parent.removeChild(el);
          }
        }
        function empty(el) {
          while (el.firstChild) {
            el.removeChild(el.firstChild);
          }
        }
        function toFront(el) {
          var parent = el.parentNode;
          if (parent && parent.lastChild !== el) {
            parent.appendChild(el);
          }
        }
        function toBack(el) {
          var parent = el.parentNode;
          if (parent && parent.firstChild !== el) {
            parent.insertBefore(el, parent.firstChild);
          }
        }
        function hasClass(el, name) {
          if (el.classList !== void 0) {
            return el.classList.contains(name);
          }
          var className = getClass(el);
          return className.length > 0 && new RegExp("(^|\\s)" + name + "(\\s|$)").test(className);
        }
        function addClass(el, name) {
          if (el.classList !== void 0) {
            var classes = splitWords(name);
            for (var i4 = 0, len = classes.length; i4 < len; i4++) {
              el.classList.add(classes[i4]);
            }
          } else if (!hasClass(el, name)) {
            var className = getClass(el);
            setClass(el, (className ? className + " " : "") + name);
          }
        }
        function removeClass(el, name) {
          if (el.classList !== void 0) {
            el.classList.remove(name);
          } else {
            setClass(el, trim((" " + getClass(el) + " ").replace(" " + name + " ", " ")));
          }
        }
        function setClass(el, name) {
          if (el.className.baseVal === void 0) {
            el.className = name;
          } else {
            el.className.baseVal = name;
          }
        }
        function getClass(el) {
          if (el.correspondingElement) {
            el = el.correspondingElement;
          }
          return el.className.baseVal === void 0 ? el.className : el.className.baseVal;
        }
        function setOpacity(el, value) {
          if ("opacity" in el.style) {
            el.style.opacity = value;
          } else if ("filter" in el.style) {
            _setOpacityIE(el, value);
          }
        }
        function _setOpacityIE(el, value) {
          var filter = false, filterName = "DXImageTransform.Microsoft.Alpha";
          try {
            filter = el.filters.item(filterName);
          } catch (e3) {
            if (value === 1) {
              return;
            }
          }
          value = Math.round(value * 100);
          if (filter) {
            filter.Enabled = value !== 100;
            filter.Opacity = value;
          } else {
            el.style.filter += " progid:" + filterName + "(opacity=" + value + ")";
          }
        }
        function testProp(props) {
          var style2 = document.documentElement.style;
          for (var i4 = 0; i4 < props.length; i4++) {
            if (props[i4] in style2) {
              return props[i4];
            }
          }
          return false;
        }
        function setTransform(el, offset, scale2) {
          var pos = offset || new Point(0, 0);
          el.style[TRANSFORM] = (Browser.ie3d ? "translate(" + pos.x + "px," + pos.y + "px)" : "translate3d(" + pos.x + "px," + pos.y + "px,0)") + (scale2 ? " scale(" + scale2 + ")" : "");
        }
        function setPosition(el, point) {
          el._leaflet_pos = point;
          if (Browser.any3d) {
            setTransform(el, point);
          } else {
            el.style.left = point.x + "px";
            el.style.top = point.y + "px";
          }
        }
        function getPosition(el) {
          return el._leaflet_pos || new Point(0, 0);
        }
        var disableTextSelection;
        var enableTextSelection;
        var _userSelect;
        if ("onselectstart" in document) {
          disableTextSelection = function() {
            on(window, "selectstart", preventDefault);
          };
          enableTextSelection = function() {
            off(window, "selectstart", preventDefault);
          };
        } else {
          var userSelectProperty = testProp(
            ["userSelect", "WebkitUserSelect", "OUserSelect", "MozUserSelect", "msUserSelect"]
          );
          disableTextSelection = function() {
            if (userSelectProperty) {
              var style2 = document.documentElement.style;
              _userSelect = style2[userSelectProperty];
              style2[userSelectProperty] = "none";
            }
          };
          enableTextSelection = function() {
            if (userSelectProperty) {
              document.documentElement.style[userSelectProperty] = _userSelect;
              _userSelect = void 0;
            }
          };
        }
        function disableImageDrag() {
          on(window, "dragstart", preventDefault);
        }
        function enableImageDrag() {
          off(window, "dragstart", preventDefault);
        }
        var _outlineElement, _outlineStyle;
        function preventOutline(element) {
          while (element.tabIndex === -1) {
            element = element.parentNode;
          }
          if (!element.style) {
            return;
          }
          restoreOutline();
          _outlineElement = element;
          _outlineStyle = element.style.outlineStyle;
          element.style.outlineStyle = "none";
          on(window, "keydown", restoreOutline);
        }
        function restoreOutline() {
          if (!_outlineElement) {
            return;
          }
          _outlineElement.style.outlineStyle = _outlineStyle;
          _outlineElement = void 0;
          _outlineStyle = void 0;
          off(window, "keydown", restoreOutline);
        }
        function getSizedParentNode(element) {
          do {
            element = element.parentNode;
          } while ((!element.offsetWidth || !element.offsetHeight) && element !== document.body);
          return element;
        }
        function getScale(element) {
          var rect = element.getBoundingClientRect();
          return {
            x: rect.width / element.offsetWidth || 1,
            y: rect.height / element.offsetHeight || 1,
            boundingClientRect: rect
          };
        }
        var DomUtil = {
          __proto__: null,
          TRANSFORM,
          TRANSITION,
          TRANSITION_END,
          get,
          getStyle,
          create: create$1,
          remove,
          empty,
          toFront,
          toBack,
          hasClass,
          addClass,
          removeClass,
          setClass,
          getClass,
          setOpacity,
          testProp,
          setTransform,
          setPosition,
          getPosition,
          get disableTextSelection() {
            return disableTextSelection;
          },
          get enableTextSelection() {
            return enableTextSelection;
          },
          disableImageDrag,
          enableImageDrag,
          preventOutline,
          restoreOutline,
          getSizedParentNode,
          getScale
        };
        function on(obj, types, fn, context) {
          if (types && typeof types === "object") {
            for (var type in types) {
              addOne(obj, type, types[type], fn);
            }
          } else {
            types = splitWords(types);
            for (var i4 = 0, len = types.length; i4 < len; i4++) {
              addOne(obj, types[i4], fn, context);
            }
          }
          return this;
        }
        var eventsKey = "_leaflet_events";
        function off(obj, types, fn, context) {
          if (arguments.length === 1) {
            batchRemove(obj);
            delete obj[eventsKey];
          } else if (types && typeof types === "object") {
            for (var type in types) {
              removeOne(obj, type, types[type], fn);
            }
          } else {
            types = splitWords(types);
            if (arguments.length === 2) {
              batchRemove(obj, function(type2) {
                return indexOf(types, type2) !== -1;
              });
            } else {
              for (var i4 = 0, len = types.length; i4 < len; i4++) {
                removeOne(obj, types[i4], fn, context);
              }
            }
          }
          return this;
        }
        function batchRemove(obj, filterFn) {
          for (var id in obj[eventsKey]) {
            var type = id.split(/\d/)[0];
            if (!filterFn || filterFn(type)) {
              removeOne(obj, type, null, null, id);
            }
          }
        }
        var mouseSubst = {
          mouseenter: "mouseover",
          mouseleave: "mouseout",
          wheel: !("onwheel" in window) && "mousewheel"
        };
        function addOne(obj, type, fn, context) {
          var id = type + stamp(fn) + (context ? "_" + stamp(context) : "");
          if (obj[eventsKey] && obj[eventsKey][id]) {
            return this;
          }
          var handler = function(e3) {
            return fn.call(context || obj, e3 || window.event);
          };
          var originalHandler = handler;
          if (!Browser.touchNative && Browser.pointer && type.indexOf("touch") === 0) {
            handler = addPointerListener(obj, type, handler);
          } else if (Browser.touch && type === "dblclick") {
            handler = addDoubleTapListener(obj, handler);
          } else if ("addEventListener" in obj) {
            if (type === "touchstart" || type === "touchmove" || type === "wheel" || type === "mousewheel") {
              obj.addEventListener(mouseSubst[type] || type, handler, Browser.passiveEvents ? { passive: false } : false);
            } else if (type === "mouseenter" || type === "mouseleave") {
              handler = function(e3) {
                e3 = e3 || window.event;
                if (isExternalTarget(obj, e3)) {
                  originalHandler(e3);
                }
              };
              obj.addEventListener(mouseSubst[type], handler, false);
            } else {
              obj.addEventListener(type, originalHandler, false);
            }
          } else {
            obj.attachEvent("on" + type, handler);
          }
          obj[eventsKey] = obj[eventsKey] || {};
          obj[eventsKey][id] = handler;
        }
        function removeOne(obj, type, fn, context, id) {
          id = id || type + stamp(fn) + (context ? "_" + stamp(context) : "");
          var handler = obj[eventsKey] && obj[eventsKey][id];
          if (!handler) {
            return this;
          }
          if (!Browser.touchNative && Browser.pointer && type.indexOf("touch") === 0) {
            removePointerListener(obj, type, handler);
          } else if (Browser.touch && type === "dblclick") {
            removeDoubleTapListener(obj, handler);
          } else if ("removeEventListener" in obj) {
            obj.removeEventListener(mouseSubst[type] || type, handler, false);
          } else {
            obj.detachEvent("on" + type, handler);
          }
          obj[eventsKey][id] = null;
        }
        function stopPropagation(e3) {
          if (e3.stopPropagation) {
            e3.stopPropagation();
          } else if (e3.originalEvent) {
            e3.originalEvent._stopped = true;
          } else {
            e3.cancelBubble = true;
          }
          return this;
        }
        function disableScrollPropagation(el) {
          addOne(el, "wheel", stopPropagation);
          return this;
        }
        function disableClickPropagation(el) {
          on(el, "mousedown touchstart dblclick contextmenu", stopPropagation);
          el["_leaflet_disable_click"] = true;
          return this;
        }
        function preventDefault(e3) {
          if (e3.preventDefault) {
            e3.preventDefault();
          } else {
            e3.returnValue = false;
          }
          return this;
        }
        function stop(e3) {
          preventDefault(e3);
          stopPropagation(e3);
          return this;
        }
        function getPropagationPath(ev) {
          if (ev.composedPath) {
            return ev.composedPath();
          }
          var path = [];
          var el = ev.target;
          while (el) {
            path.push(el);
            el = el.parentNode;
          }
          return path;
        }
        function getMousePosition(e3, container) {
          if (!container) {
            return new Point(e3.clientX, e3.clientY);
          }
          var scale2 = getScale(container), offset = scale2.boundingClientRect;
          return new Point(
            // offset.left/top values are in page scale (like clientX/Y),
            // whereas clientLeft/Top (border width) values are the original values (before CSS scale applies).
            (e3.clientX - offset.left) / scale2.x - container.clientLeft,
            (e3.clientY - offset.top) / scale2.y - container.clientTop
          );
        }
        var wheelPxFactor = Browser.linux && Browser.chrome ? window.devicePixelRatio : Browser.mac ? window.devicePixelRatio * 3 : window.devicePixelRatio > 0 ? 2 * window.devicePixelRatio : 1;
        function getWheelDelta(e3) {
          return Browser.edge ? e3.wheelDeltaY / 2 : (
            // Don't trust window-geometry-based delta
            e3.deltaY && e3.deltaMode === 0 ? -e3.deltaY / wheelPxFactor : (
              // Pixels
              e3.deltaY && e3.deltaMode === 1 ? -e3.deltaY * 20 : (
                // Lines
                e3.deltaY && e3.deltaMode === 2 ? -e3.deltaY * 60 : (
                  // Pages
                  e3.deltaX || e3.deltaZ ? 0 : (
                    // Skip horizontal/depth wheel events
                    e3.wheelDelta ? (e3.wheelDeltaY || e3.wheelDelta) / 2 : (
                      // Legacy IE pixels
                      e3.detail && Math.abs(e3.detail) < 32765 ? -e3.detail * 20 : (
                        // Legacy Moz lines
                        e3.detail ? e3.detail / -32765 * 60 : (
                          // Legacy Moz pages
                          0
                        )
                      )
                    )
                  )
                )
              )
            )
          );
        }
        function isExternalTarget(el, e3) {
          var related = e3.relatedTarget;
          if (!related) {
            return true;
          }
          try {
            while (related && related !== el) {
              related = related.parentNode;
            }
          } catch (err) {
            return false;
          }
          return related !== el;
        }
        var DomEvent = {
          __proto__: null,
          on,
          off,
          stopPropagation,
          disableScrollPropagation,
          disableClickPropagation,
          preventDefault,
          stop,
          getPropagationPath,
          getMousePosition,
          getWheelDelta,
          isExternalTarget,
          addListener: on,
          removeListener: off
        };
        var PosAnimation = Evented.extend({
          // @method run(el: HTMLElement, newPos: Point, duration?: Number, easeLinearity?: Number)
          // Run an animation of a given element to a new position, optionally setting
          // duration in seconds (`0.25` by default) and easing linearity factor (3rd
          // argument of the [cubic bezier curve](https://cubic-bezier.com/#0,0,.5,1),
          // `0.5` by default).
          run: function(el, newPos, duration, easeLinearity) {
            this.stop();
            this._el = el;
            this._inProgress = true;
            this._duration = duration || 0.25;
            this._easeOutPower = 1 / Math.max(easeLinearity || 0.5, 0.2);
            this._startPos = getPosition(el);
            this._offset = newPos.subtract(this._startPos);
            this._startTime = +/* @__PURE__ */ new Date();
            this.fire("start");
            this._animate();
          },
          // @method stop()
          // Stops the animation (if currently running).
          stop: function() {
            if (!this._inProgress) {
              return;
            }
            this._step(true);
            this._complete();
          },
          _animate: function() {
            this._animId = requestAnimFrame(this._animate, this);
            this._step();
          },
          _step: function(round) {
            var elapsed = +/* @__PURE__ */ new Date() - this._startTime, duration = this._duration * 1e3;
            if (elapsed < duration) {
              this._runFrame(this._easeOut(elapsed / duration), round);
            } else {
              this._runFrame(1);
              this._complete();
            }
          },
          _runFrame: function(progress, round) {
            var pos = this._startPos.add(this._offset.multiplyBy(progress));
            if (round) {
              pos._round();
            }
            setPosition(this._el, pos);
            this.fire("step");
          },
          _complete: function() {
            cancelAnimFrame(this._animId);
            this._inProgress = false;
            this.fire("end");
          },
          _easeOut: function(t3) {
            return 1 - Math.pow(1 - t3, this._easeOutPower);
          }
        });
        var Map2 = Evented.extend({
          options: {
            // @section Map State Options
            // @option crs: CRS = L.CRS.EPSG3857
            // The [Coordinate Reference System](#crs) to use. Don't change this if you're not
            // sure what it means.
            crs: EPSG3857,
            // @option center: LatLng = undefined
            // Initial geographic center of the map
            center: void 0,
            // @option zoom: Number = undefined
            // Initial map zoom level
            zoom: void 0,
            // @option minZoom: Number = *
            // Minimum zoom level of the map.
            // If not specified and at least one `GridLayer` or `TileLayer` is in the map,
            // the lowest of their `minZoom` options will be used instead.
            minZoom: void 0,
            // @option maxZoom: Number = *
            // Maximum zoom level of the map.
            // If not specified and at least one `GridLayer` or `TileLayer` is in the map,
            // the highest of their `maxZoom` options will be used instead.
            maxZoom: void 0,
            // @option layers: Layer[] = []
            // Array of layers that will be added to the map initially
            layers: [],
            // @option maxBounds: LatLngBounds = null
            // When this option is set, the map restricts the view to the given
            // geographical bounds, bouncing the user back if the user tries to pan
            // outside the view. To set the restriction dynamically, use
            // [`setMaxBounds`](#map-setmaxbounds) method.
            maxBounds: void 0,
            // @option renderer: Renderer = *
            // The default method for drawing vector layers on the map. `L.SVG`
            // or `L.Canvas` by default depending on browser support.
            renderer: void 0,
            // @section Animation Options
            // @option zoomAnimation: Boolean = true
            // Whether the map zoom animation is enabled. By default it's enabled
            // in all browsers that support CSS3 Transitions except Android.
            zoomAnimation: true,
            // @option zoomAnimationThreshold: Number = 4
            // Won't animate zoom if the zoom difference exceeds this value.
            zoomAnimationThreshold: 4,
            // @option fadeAnimation: Boolean = true
            // Whether the tile fade animation is enabled. By default it's enabled
            // in all browsers that support CSS3 Transitions except Android.
            fadeAnimation: true,
            // @option markerZoomAnimation: Boolean = true
            // Whether markers animate their zoom with the zoom animation, if disabled
            // they will disappear for the length of the animation. By default it's
            // enabled in all browsers that support CSS3 Transitions except Android.
            markerZoomAnimation: true,
            // @option transform3DLimit: Number = 2^23
            // Defines the maximum size of a CSS translation transform. The default
            // value should not be changed unless a web browser positions layers in
            // the wrong place after doing a large `panBy`.
            transform3DLimit: 8388608,
            // Precision limit of a 32-bit float
            // @section Interaction Options
            // @option zoomSnap: Number = 1
            // Forces the map's zoom level to always be a multiple of this, particularly
            // right after a [`fitBounds()`](#map-fitbounds) or a pinch-zoom.
            // By default, the zoom level snaps to the nearest integer; lower values
            // (e.g. `0.5` or `0.1`) allow for greater granularity. A value of `0`
            // means the zoom level will not be snapped after `fitBounds` or a pinch-zoom.
            zoomSnap: 1,
            // @option zoomDelta: Number = 1
            // Controls how much the map's zoom level will change after a
            // [`zoomIn()`](#map-zoomin), [`zoomOut()`](#map-zoomout), pressing `+`
            // or `-` on the keyboard, or using the [zoom controls](#control-zoom).
            // Values smaller than `1` (e.g. `0.5`) allow for greater granularity.
            zoomDelta: 1,
            // @option trackResize: Boolean = true
            // Whether the map automatically handles browser window resize to update itself.
            trackResize: true
          },
          initialize: function(id, options) {
            options = setOptions(this, options);
            this._handlers = [];
            this._layers = {};
            this._zoomBoundLayers = {};
            this._sizeChanged = true;
            this._initContainer(id);
            this._initLayout();
            this._onResize = bind(this._onResize, this);
            this._initEvents();
            if (options.maxBounds) {
              this.setMaxBounds(options.maxBounds);
            }
            if (options.zoom !== void 0) {
              this._zoom = this._limitZoom(options.zoom);
            }
            if (options.center && options.zoom !== void 0) {
              this.setView(toLatLng(options.center), options.zoom, { reset: true });
            }
            this.callInitHooks();
            this._zoomAnimated = TRANSITION && Browser.any3d && !Browser.mobileOpera && this.options.zoomAnimation;
            if (this._zoomAnimated) {
              this._createAnimProxy();
              on(this._proxy, TRANSITION_END, this._catchTransitionEnd, this);
            }
            this._addLayers(this.options.layers);
          },
          // @section Methods for modifying map state
          // @method setView(center: LatLng, zoom: Number, options?: Zoom/pan options): this
          // Sets the view of the map (geographical center and zoom) with the given
          // animation options.
          setView: function(center, zoom2, options) {
            zoom2 = zoom2 === void 0 ? this._zoom : this._limitZoom(zoom2);
            center = this._limitCenter(toLatLng(center), zoom2, this.options.maxBounds);
            options = options || {};
            this._stop();
            if (this._loaded && !options.reset && options !== true) {
              if (options.animate !== void 0) {
                options.zoom = extend({ animate: options.animate }, options.zoom);
                options.pan = extend({ animate: options.animate, duration: options.duration }, options.pan);
              }
              var moved = this._zoom !== zoom2 ? this._tryAnimatedZoom && this._tryAnimatedZoom(center, zoom2, options.zoom) : this._tryAnimatedPan(center, options.pan);
              if (moved) {
                clearTimeout(this._sizeTimer);
                return this;
              }
            }
            this._resetView(center, zoom2, options.pan && options.pan.noMoveStart);
            return this;
          },
          // @method setZoom(zoom: Number, options?: Zoom/pan options): this
          // Sets the zoom of the map.
          setZoom: function(zoom2, options) {
            if (!this._loaded) {
              this._zoom = zoom2;
              return this;
            }
            return this.setView(this.getCenter(), zoom2, { zoom: options });
          },
          // @method zoomIn(delta?: Number, options?: Zoom options): this
          // Increases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
          zoomIn: function(delta, options) {
            delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
            return this.setZoom(this._zoom + delta, options);
          },
          // @method zoomOut(delta?: Number, options?: Zoom options): this
          // Decreases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
          zoomOut: function(delta, options) {
            delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
            return this.setZoom(this._zoom - delta, options);
          },
          // @method setZoomAround(latlng: LatLng, zoom: Number, options: Zoom options): this
          // Zooms the map while keeping a specified geographical point on the map
          // stationary (e.g. used internally for scroll zoom and double-click zoom).
          // @alternative
          // @method setZoomAround(offset: Point, zoom: Number, options: Zoom options): this
          // Zooms the map while keeping a specified pixel on the map (relative to the top-left corner) stationary.
          setZoomAround: function(latlng, zoom2, options) {
            var scale2 = this.getZoomScale(zoom2), viewHalf = this.getSize().divideBy(2), containerPoint = latlng instanceof Point ? latlng : this.latLngToContainerPoint(latlng), centerOffset = containerPoint.subtract(viewHalf).multiplyBy(1 - 1 / scale2), newCenter = this.containerPointToLatLng(viewHalf.add(centerOffset));
            return this.setView(newCenter, zoom2, { zoom: options });
          },
          _getBoundsCenterZoom: function(bounds, options) {
            options = options || {};
            bounds = bounds.getBounds ? bounds.getBounds() : toLatLngBounds(bounds);
            var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]), paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]), zoom2 = this.getBoundsZoom(bounds, false, paddingTL.add(paddingBR));
            zoom2 = typeof options.maxZoom === "number" ? Math.min(options.maxZoom, zoom2) : zoom2;
            if (zoom2 === Infinity) {
              return {
                center: bounds.getCenter(),
                zoom: zoom2
              };
            }
            var paddingOffset = paddingBR.subtract(paddingTL).divideBy(2), swPoint = this.project(bounds.getSouthWest(), zoom2), nePoint = this.project(bounds.getNorthEast(), zoom2), center = this.unproject(swPoint.add(nePoint).divideBy(2).add(paddingOffset), zoom2);
            return {
              center,
              zoom: zoom2
            };
          },
          // @method fitBounds(bounds: LatLngBounds, options?: fitBounds options): this
          // Sets a map view that contains the given geographical bounds with the
          // maximum zoom level possible.
          fitBounds: function(bounds, options) {
            bounds = toLatLngBounds(bounds);
            if (!bounds.isValid()) {
              throw new Error("Bounds are not valid.");
            }
            var target = this._getBoundsCenterZoom(bounds, options);
            return this.setView(target.center, target.zoom, options);
          },
          // @method fitWorld(options?: fitBounds options): this
          // Sets a map view that mostly contains the whole world with the maximum
          // zoom level possible.
          fitWorld: function(options) {
            return this.fitBounds([[-90, -180], [90, 180]], options);
          },
          // @method panTo(latlng: LatLng, options?: Pan options): this
          // Pans the map to a given center.
          panTo: function(center, options) {
            return this.setView(center, this._zoom, { pan: options });
          },
          // @method panBy(offset: Point, options?: Pan options): this
          // Pans the map by a given number of pixels (animated).
          panBy: function(offset, options) {
            offset = toPoint(offset).round();
            options = options || {};
            if (!offset.x && !offset.y) {
              return this.fire("moveend");
            }
            if (options.animate !== true && !this.getSize().contains(offset)) {
              this._resetView(this.unproject(this.project(this.getCenter()).add(offset)), this.getZoom());
              return this;
            }
            if (!this._panAnim) {
              this._panAnim = new PosAnimation();
              this._panAnim.on({
                "step": this._onPanTransitionStep,
                "end": this._onPanTransitionEnd
              }, this);
            }
            if (!options.noMoveStart) {
              this.fire("movestart");
            }
            if (options.animate !== false) {
              addClass(this._mapPane, "leaflet-pan-anim");
              var newPos = this._getMapPanePos().subtract(offset).round();
              this._panAnim.run(this._mapPane, newPos, options.duration || 0.25, options.easeLinearity);
            } else {
              this._rawPanBy(offset);
              this.fire("move").fire("moveend");
            }
            return this;
          },
          // @method flyTo(latlng: LatLng, zoom?: Number, options?: Zoom/pan options): this
          // Sets the view of the map (geographical center and zoom) performing a smooth
          // pan-zoom animation.
          flyTo: function(targetCenter, targetZoom, options) {
            options = options || {};
            if (options.animate === false || !Browser.any3d) {
              return this.setView(targetCenter, targetZoom, options);
            }
            this._stop();
            var from = this.project(this.getCenter()), to = this.project(targetCenter), size = this.getSize(), startZoom = this._zoom;
            targetCenter = toLatLng(targetCenter);
            targetZoom = targetZoom === void 0 ? startZoom : targetZoom;
            var w0 = Math.max(size.x, size.y), w1 = w0 * this.getZoomScale(startZoom, targetZoom), u1 = to.distanceTo(from) || 1, rho = 1.42, rho2 = rho * rho;
            function r3(i4) {
              var s1 = i4 ? -1 : 1, s22 = i4 ? w1 : w0, t1 = w1 * w1 - w0 * w0 + s1 * rho2 * rho2 * u1 * u1, b1 = 2 * s22 * rho2 * u1, b2 = t1 / b1, sq = Math.sqrt(b2 * b2 + 1) - b2;
              var log = sq < 1e-9 ? -18 : Math.log(sq);
              return log;
            }
            function sinh(n2) {
              return (Math.exp(n2) - Math.exp(-n2)) / 2;
            }
            function cosh(n2) {
              return (Math.exp(n2) + Math.exp(-n2)) / 2;
            }
            function tanh(n2) {
              return sinh(n2) / cosh(n2);
            }
            var r0 = r3(0);
            function w3(s3) {
              return w0 * (cosh(r0) / cosh(r0 + rho * s3));
            }
            function u4(s3) {
              return w0 * (cosh(r0) * tanh(r0 + rho * s3) - sinh(r0)) / rho2;
            }
            function easeOut(t3) {
              return 1 - Math.pow(1 - t3, 1.5);
            }
            var start = Date.now(), S2 = (r3(1) - r0) / rho, duration = options.duration ? 1e3 * options.duration : 1e3 * S2 * 0.8;
            function frame() {
              var t3 = (Date.now() - start) / duration, s3 = easeOut(t3) * S2;
              if (t3 <= 1) {
                this._flyToFrame = requestAnimFrame(frame, this);
                this._move(
                  this.unproject(from.add(to.subtract(from).multiplyBy(u4(s3) / u1)), startZoom),
                  this.getScaleZoom(w0 / w3(s3), startZoom),
                  { flyTo: true }
                );
              } else {
                this._move(targetCenter, targetZoom)._moveEnd(true);
              }
            }
            this._moveStart(true, options.noMoveStart);
            frame.call(this);
            return this;
          },
          // @method flyToBounds(bounds: LatLngBounds, options?: fitBounds options): this
          // Sets the view of the map with a smooth animation like [`flyTo`](#map-flyto),
          // but takes a bounds parameter like [`fitBounds`](#map-fitbounds).
          flyToBounds: function(bounds, options) {
            var target = this._getBoundsCenterZoom(bounds, options);
            return this.flyTo(target.center, target.zoom, options);
          },
          // @method setMaxBounds(bounds: LatLngBounds): this
          // Restricts the map view to the given bounds (see the [maxBounds](#map-maxbounds) option).
          setMaxBounds: function(bounds) {
            bounds = toLatLngBounds(bounds);
            if (this.listens("moveend", this._panInsideMaxBounds)) {
              this.off("moveend", this._panInsideMaxBounds);
            }
            if (!bounds.isValid()) {
              this.options.maxBounds = null;
              return this;
            }
            this.options.maxBounds = bounds;
            if (this._loaded) {
              this._panInsideMaxBounds();
            }
            return this.on("moveend", this._panInsideMaxBounds);
          },
          // @method setMinZoom(zoom: Number): this
          // Sets the lower limit for the available zoom levels (see the [minZoom](#map-minzoom) option).
          setMinZoom: function(zoom2) {
            var oldZoom = this.options.minZoom;
            this.options.minZoom = zoom2;
            if (this._loaded && oldZoom !== zoom2) {
              this.fire("zoomlevelschange");
              if (this.getZoom() < this.options.minZoom) {
                return this.setZoom(zoom2);
              }
            }
            return this;
          },
          // @method setMaxZoom(zoom: Number): this
          // Sets the upper limit for the available zoom levels (see the [maxZoom](#map-maxzoom) option).
          setMaxZoom: function(zoom2) {
            var oldZoom = this.options.maxZoom;
            this.options.maxZoom = zoom2;
            if (this._loaded && oldZoom !== zoom2) {
              this.fire("zoomlevelschange");
              if (this.getZoom() > this.options.maxZoom) {
                return this.setZoom(zoom2);
              }
            }
            return this;
          },
          // @method panInsideBounds(bounds: LatLngBounds, options?: Pan options): this
          // Pans the map to the closest view that would lie inside the given bounds (if it's not already), controlling the animation using the options specific, if any.
          panInsideBounds: function(bounds, options) {
            this._enforcingBounds = true;
            var center = this.getCenter(), newCenter = this._limitCenter(center, this._zoom, toLatLngBounds(bounds));
            if (!center.equals(newCenter)) {
              this.panTo(newCenter, options);
            }
            this._enforcingBounds = false;
            return this;
          },
          // @method panInside(latlng: LatLng, options?: padding options): this
          // Pans the map the minimum amount to make the `latlng` visible. Use
          // padding options to fit the display to more restricted bounds.
          // If `latlng` is already within the (optionally padded) display bounds,
          // the map will not be panned.
          panInside: function(latlng, options) {
            options = options || {};
            var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]), paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]), pixelCenter = this.project(this.getCenter()), pixelPoint = this.project(latlng), pixelBounds = this.getPixelBounds(), paddedBounds = toBounds([pixelBounds.min.add(paddingTL), pixelBounds.max.subtract(paddingBR)]), paddedSize = paddedBounds.getSize();
            if (!paddedBounds.contains(pixelPoint)) {
              this._enforcingBounds = true;
              var centerOffset = pixelPoint.subtract(paddedBounds.getCenter());
              var offset = paddedBounds.extend(pixelPoint).getSize().subtract(paddedSize);
              pixelCenter.x += centerOffset.x < 0 ? -offset.x : offset.x;
              pixelCenter.y += centerOffset.y < 0 ? -offset.y : offset.y;
              this.panTo(this.unproject(pixelCenter), options);
              this._enforcingBounds = false;
            }
            return this;
          },
          // @method invalidateSize(options: Zoom/pan options): this
          // Checks if the map container size changed and updates the map if so —
          // call it after you've changed the map size dynamically, also animating
          // pan by default. If `options.pan` is `false`, panning will not occur.
          // If `options.debounceMoveend` is `true`, it will delay `moveend` event so
          // that it doesn't happen often even if the method is called many
          // times in a row.
          // @alternative
          // @method invalidateSize(animate: Boolean): this
          // Checks if the map container size changed and updates the map if so —
          // call it after you've changed the map size dynamically, also animating
          // pan by default.
          invalidateSize: function(options) {
            if (!this._loaded) {
              return this;
            }
            options = extend({
              animate: false,
              pan: true
            }, options === true ? { animate: true } : options);
            var oldSize = this.getSize();
            this._sizeChanged = true;
            this._lastCenter = null;
            var newSize = this.getSize(), oldCenter = oldSize.divideBy(2).round(), newCenter = newSize.divideBy(2).round(), offset = oldCenter.subtract(newCenter);
            if (!offset.x && !offset.y) {
              return this;
            }
            if (options.animate && options.pan) {
              this.panBy(offset);
            } else {
              if (options.pan) {
                this._rawPanBy(offset);
              }
              this.fire("move");
              if (options.debounceMoveend) {
                clearTimeout(this._sizeTimer);
                this._sizeTimer = setTimeout(bind(this.fire, this, "moveend"), 200);
              } else {
                this.fire("moveend");
              }
            }
            return this.fire("resize", {
              oldSize,
              newSize
            });
          },
          // @section Methods for modifying map state
          // @method stop(): this
          // Stops the currently running `panTo` or `flyTo` animation, if any.
          stop: function() {
            this.setZoom(this._limitZoom(this._zoom));
            if (!this.options.zoomSnap) {
              this.fire("viewreset");
            }
            return this._stop();
          },
          // @section Geolocation methods
          // @method locate(options?: Locate options): this
          // Tries to locate the user using the Geolocation API, firing a [`locationfound`](#map-locationfound)
          // event with location data on success or a [`locationerror`](#map-locationerror) event on failure,
          // and optionally sets the map view to the user's location with respect to
          // detection accuracy (or to the world view if geolocation failed).
          // Note that, if your page doesn't use HTTPS, this method will fail in
          // modern browsers ([Chrome 50 and newer](https://sites.google.com/a/chromium.org/dev/Home/chromium-security/deprecating-powerful-features-on-insecure-origins))
          // See `Locate options` for more details.
          locate: function(options) {
            options = this._locateOptions = extend({
              timeout: 1e4,
              watch: false
              // setView: false
              // maxZoom: <Number>
              // maximumAge: 0
              // enableHighAccuracy: false
            }, options);
            if (!("geolocation" in navigator)) {
              this._handleGeolocationError({
                code: 0,
                message: "Geolocation not supported."
              });
              return this;
            }
            var onResponse = bind(this._handleGeolocationResponse, this), onError = bind(this._handleGeolocationError, this);
            if (options.watch) {
              this._locationWatchId = navigator.geolocation.watchPosition(onResponse, onError, options);
            } else {
              navigator.geolocation.getCurrentPosition(onResponse, onError, options);
            }
            return this;
          },
          // @method stopLocate(): this
          // Stops watching location previously initiated by `map.locate({watch: true})`
          // and aborts resetting the map view if map.locate was called with
          // `{setView: true}`.
          stopLocate: function() {
            if (navigator.geolocation && navigator.geolocation.clearWatch) {
              navigator.geolocation.clearWatch(this._locationWatchId);
            }
            if (this._locateOptions) {
              this._locateOptions.setView = false;
            }
            return this;
          },
          _handleGeolocationError: function(error) {
            if (!this._container._leaflet_id) {
              return;
            }
            var c3 = error.code, message = error.message || (c3 === 1 ? "permission denied" : c3 === 2 ? "position unavailable" : "timeout");
            if (this._locateOptions.setView && !this._loaded) {
              this.fitWorld();
            }
            this.fire("locationerror", {
              code: c3,
              message: "Geolocation error: " + message + "."
            });
          },
          _handleGeolocationResponse: function(pos) {
            if (!this._container._leaflet_id) {
              return;
            }
            var lat = pos.coords.latitude, lng = pos.coords.longitude, latlng = new LatLng(lat, lng), bounds = latlng.toBounds(pos.coords.accuracy * 2), options = this._locateOptions;
            if (options.setView) {
              var zoom2 = this.getBoundsZoom(bounds);
              this.setView(latlng, options.maxZoom ? Math.min(zoom2, options.maxZoom) : zoom2);
            }
            var data = {
              latlng,
              bounds,
              timestamp: pos.timestamp
            };
            for (var i4 in pos.coords) {
              if (typeof pos.coords[i4] === "number") {
                data[i4] = pos.coords[i4];
              }
            }
            this.fire("locationfound", data);
          },
          // TODO Appropriate docs section?
          // @section Other Methods
          // @method addHandler(name: String, HandlerClass: Function): this
          // Adds a new `Handler` to the map, given its name and constructor function.
          addHandler: function(name, HandlerClass) {
            if (!HandlerClass) {
              return this;
            }
            var handler = this[name] = new HandlerClass(this);
            this._handlers.push(handler);
            if (this.options[name]) {
              handler.enable();
            }
            return this;
          },
          // @method remove(): this
          // Destroys the map and clears all related event listeners.
          remove: function() {
            this._initEvents(true);
            if (this.options.maxBounds) {
              this.off("moveend", this._panInsideMaxBounds);
            }
            if (this._containerId !== this._container._leaflet_id) {
              throw new Error("Map container is being reused by another instance");
            }
            try {
              delete this._container._leaflet_id;
              delete this._containerId;
            } catch (e3) {
              this._container._leaflet_id = void 0;
              this._containerId = void 0;
            }
            if (this._locationWatchId !== void 0) {
              this.stopLocate();
            }
            this._stop();
            remove(this._mapPane);
            if (this._clearControlPos) {
              this._clearControlPos();
            }
            if (this._resizeRequest) {
              cancelAnimFrame(this._resizeRequest);
              this._resizeRequest = null;
            }
            this._clearHandlers();
            if (this._loaded) {
              this.fire("unload");
            }
            var i4;
            for (i4 in this._layers) {
              this._layers[i4].remove();
            }
            for (i4 in this._panes) {
              remove(this._panes[i4]);
            }
            this._layers = [];
            this._panes = [];
            delete this._mapPane;
            delete this._renderer;
            return this;
          },
          // @section Other Methods
          // @method createPane(name: String, container?: HTMLElement): HTMLElement
          // Creates a new [map pane](#map-pane) with the given name if it doesn't exist already,
          // then returns it. The pane is created as a child of `container`, or
          // as a child of the main map pane if not set.
          createPane: function(name, container) {
            var className = "leaflet-pane" + (name ? " leaflet-" + name.replace("Pane", "") + "-pane" : ""), pane = create$1("div", className, container || this._mapPane);
            if (name) {
              this._panes[name] = pane;
            }
            return pane;
          },
          // @section Methods for Getting Map State
          // @method getCenter(): LatLng
          // Returns the geographical center of the map view
          getCenter: function() {
            this._checkIfLoaded();
            if (this._lastCenter && !this._moved()) {
              return this._lastCenter.clone();
            }
            return this.layerPointToLatLng(this._getCenterLayerPoint());
          },
          // @method getZoom(): Number
          // Returns the current zoom level of the map view
          getZoom: function() {
            return this._zoom;
          },
          // @method getBounds(): LatLngBounds
          // Returns the geographical bounds visible in the current map view
          getBounds: function() {
            var bounds = this.getPixelBounds(), sw = this.unproject(bounds.getBottomLeft()), ne = this.unproject(bounds.getTopRight());
            return new LatLngBounds(sw, ne);
          },
          // @method getMinZoom(): Number
          // Returns the minimum zoom level of the map (if set in the `minZoom` option of the map or of any layers), or `0` by default.
          getMinZoom: function() {
            return this.options.minZoom === void 0 ? this._layersMinZoom || 0 : this.options.minZoom;
          },
          // @method getMaxZoom(): Number
          // Returns the maximum zoom level of the map (if set in the `maxZoom` option of the map or of any layers).
          getMaxZoom: function() {
            return this.options.maxZoom === void 0 ? this._layersMaxZoom === void 0 ? Infinity : this._layersMaxZoom : this.options.maxZoom;
          },
          // @method getBoundsZoom(bounds: LatLngBounds, inside?: Boolean, padding?: Point): Number
          // Returns the maximum zoom level on which the given bounds fit to the map
          // view in its entirety. If `inside` (optional) is set to `true`, the method
          // instead returns the minimum zoom level on which the map view fits into
          // the given bounds in its entirety.
          getBoundsZoom: function(bounds, inside, padding) {
            bounds = toLatLngBounds(bounds);
            padding = toPoint(padding || [0, 0]);
            var zoom2 = this.getZoom() || 0, min = this.getMinZoom(), max = this.getMaxZoom(), nw = bounds.getNorthWest(), se = bounds.getSouthEast(), size = this.getSize().subtract(padding), boundsSize = toBounds(this.project(se, zoom2), this.project(nw, zoom2)).getSize(), snap = Browser.any3d ? this.options.zoomSnap : 1, scalex = size.x / boundsSize.x, scaley = size.y / boundsSize.y, scale2 = inside ? Math.max(scalex, scaley) : Math.min(scalex, scaley);
            zoom2 = this.getScaleZoom(scale2, zoom2);
            if (snap) {
              zoom2 = Math.round(zoom2 / (snap / 100)) * (snap / 100);
              zoom2 = inside ? Math.ceil(zoom2 / snap) * snap : Math.floor(zoom2 / snap) * snap;
            }
            return Math.max(min, Math.min(max, zoom2));
          },
          // @method getSize(): Point
          // Returns the current size of the map container (in pixels).
          getSize: function() {
            if (!this._size || this._sizeChanged) {
              this._size = new Point(
                this._container.clientWidth || 0,
                this._container.clientHeight || 0
              );
              this._sizeChanged = false;
            }
            return this._size.clone();
          },
          // @method getPixelBounds(): Bounds
          // Returns the bounds of the current map view in projected pixel
          // coordinates (sometimes useful in layer and overlay implementations).
          getPixelBounds: function(center, zoom2) {
            var topLeftPoint = this._getTopLeftPoint(center, zoom2);
            return new Bounds(topLeftPoint, topLeftPoint.add(this.getSize()));
          },
          // TODO: Check semantics - isn't the pixel origin the 0,0 coord relative to
          // the map pane? "left point of the map layer" can be confusing, specially
          // since there can be negative offsets.
          // @method getPixelOrigin(): Point
          // Returns the projected pixel coordinates of the top left point of
          // the map layer (useful in custom layer and overlay implementations).
          getPixelOrigin: function() {
            this._checkIfLoaded();
            return this._pixelOrigin;
          },
          // @method getPixelWorldBounds(zoom?: Number): Bounds
          // Returns the world's bounds in pixel coordinates for zoom level `zoom`.
          // If `zoom` is omitted, the map's current zoom level is used.
          getPixelWorldBounds: function(zoom2) {
            return this.options.crs.getProjectedBounds(zoom2 === void 0 ? this.getZoom() : zoom2);
          },
          // @section Other Methods
          // @method getPane(pane: String|HTMLElement): HTMLElement
          // Returns a [map pane](#map-pane), given its name or its HTML element (its identity).
          getPane: function(pane) {
            return typeof pane === "string" ? this._panes[pane] : pane;
          },
          // @method getPanes(): Object
          // Returns a plain object containing the names of all [panes](#map-pane) as keys and
          // the panes as values.
          getPanes: function() {
            return this._panes;
          },
          // @method getContainer: HTMLElement
          // Returns the HTML element that contains the map.
          getContainer: function() {
            return this._container;
          },
          // @section Conversion Methods
          // @method getZoomScale(toZoom: Number, fromZoom: Number): Number
          // Returns the scale factor to be applied to a map transition from zoom level
          // `fromZoom` to `toZoom`. Used internally to help with zoom animations.
          getZoomScale: function(toZoom, fromZoom) {
            var crs = this.options.crs;
            fromZoom = fromZoom === void 0 ? this._zoom : fromZoom;
            return crs.scale(toZoom) / crs.scale(fromZoom);
          },
          // @method getScaleZoom(scale: Number, fromZoom: Number): Number
          // Returns the zoom level that the map would end up at, if it is at `fromZoom`
          // level and everything is scaled by a factor of `scale`. Inverse of
          // [`getZoomScale`](#map-getZoomScale).
          getScaleZoom: function(scale2, fromZoom) {
            var crs = this.options.crs;
            fromZoom = fromZoom === void 0 ? this._zoom : fromZoom;
            var zoom2 = crs.zoom(scale2 * crs.scale(fromZoom));
            return isNaN(zoom2) ? Infinity : zoom2;
          },
          // @method project(latlng: LatLng, zoom: Number): Point
          // Projects a geographical coordinate `LatLng` according to the projection
          // of the map's CRS, then scales it according to `zoom` and the CRS's
          // `Transformation`. The result is pixel coordinate relative to
          // the CRS origin.
          project: function(latlng, zoom2) {
            zoom2 = zoom2 === void 0 ? this._zoom : zoom2;
            return this.options.crs.latLngToPoint(toLatLng(latlng), zoom2);
          },
          // @method unproject(point: Point, zoom: Number): LatLng
          // Inverse of [`project`](#map-project).
          unproject: function(point, zoom2) {
            zoom2 = zoom2 === void 0 ? this._zoom : zoom2;
            return this.options.crs.pointToLatLng(toPoint(point), zoom2);
          },
          // @method layerPointToLatLng(point: Point): LatLng
          // Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
          // returns the corresponding geographical coordinate (for the current zoom level).
          layerPointToLatLng: function(point) {
            var projectedPoint = toPoint(point).add(this.getPixelOrigin());
            return this.unproject(projectedPoint);
          },
          // @method latLngToLayerPoint(latlng: LatLng): Point
          // Given a geographical coordinate, returns the corresponding pixel coordinate
          // relative to the [origin pixel](#map-getpixelorigin).
          latLngToLayerPoint: function(latlng) {
            var projectedPoint = this.project(toLatLng(latlng))._round();
            return projectedPoint._subtract(this.getPixelOrigin());
          },
          // @method wrapLatLng(latlng: LatLng): LatLng
          // Returns a `LatLng` where `lat` and `lng` has been wrapped according to the
          // map's CRS's `wrapLat` and `wrapLng` properties, if they are outside the
          // CRS's bounds.
          // By default this means longitude is wrapped around the dateline so its
          // value is between -180 and +180 degrees.
          wrapLatLng: function(latlng) {
            return this.options.crs.wrapLatLng(toLatLng(latlng));
          },
          // @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
          // Returns a `LatLngBounds` with the same size as the given one, ensuring that
          // its center is within the CRS's bounds.
          // By default this means the center longitude is wrapped around the dateline so its
          // value is between -180 and +180 degrees, and the majority of the bounds
          // overlaps the CRS's bounds.
          wrapLatLngBounds: function(latlng) {
            return this.options.crs.wrapLatLngBounds(toLatLngBounds(latlng));
          },
          // @method distance(latlng1: LatLng, latlng2: LatLng): Number
          // Returns the distance between two geographical coordinates according to
          // the map's CRS. By default this measures distance in meters.
          distance: function(latlng1, latlng2) {
            return this.options.crs.distance(toLatLng(latlng1), toLatLng(latlng2));
          },
          // @method containerPointToLayerPoint(point: Point): Point
          // Given a pixel coordinate relative to the map container, returns the corresponding
          // pixel coordinate relative to the [origin pixel](#map-getpixelorigin).
          containerPointToLayerPoint: function(point) {
            return toPoint(point).subtract(this._getMapPanePos());
          },
          // @method layerPointToContainerPoint(point: Point): Point
          // Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
          // returns the corresponding pixel coordinate relative to the map container.
          layerPointToContainerPoint: function(point) {
            return toPoint(point).add(this._getMapPanePos());
          },
          // @method containerPointToLatLng(point: Point): LatLng
          // Given a pixel coordinate relative to the map container, returns
          // the corresponding geographical coordinate (for the current zoom level).
          containerPointToLatLng: function(point) {
            var layerPoint = this.containerPointToLayerPoint(toPoint(point));
            return this.layerPointToLatLng(layerPoint);
          },
          // @method latLngToContainerPoint(latlng: LatLng): Point
          // Given a geographical coordinate, returns the corresponding pixel coordinate
          // relative to the map container.
          latLngToContainerPoint: function(latlng) {
            return this.layerPointToContainerPoint(this.latLngToLayerPoint(toLatLng(latlng)));
          },
          // @method mouseEventToContainerPoint(ev: MouseEvent): Point
          // Given a MouseEvent object, returns the pixel coordinate relative to the
          // map container where the event took place.
          mouseEventToContainerPoint: function(e3) {
            return getMousePosition(e3, this._container);
          },
          // @method mouseEventToLayerPoint(ev: MouseEvent): Point
          // Given a MouseEvent object, returns the pixel coordinate relative to
          // the [origin pixel](#map-getpixelorigin) where the event took place.
          mouseEventToLayerPoint: function(e3) {
            return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(e3));
          },
          // @method mouseEventToLatLng(ev: MouseEvent): LatLng
          // Given a MouseEvent object, returns geographical coordinate where the
          // event took place.
          mouseEventToLatLng: function(e3) {
            return this.layerPointToLatLng(this.mouseEventToLayerPoint(e3));
          },
          // map initialization methods
          _initContainer: function(id) {
            var container = this._container = get(id);
            if (!container) {
              throw new Error("Map container not found.");
            } else if (container._leaflet_id) {
              throw new Error("Map container is already initialized.");
            }
            on(container, "scroll", this._onScroll, this);
            this._containerId = stamp(container);
          },
          _initLayout: function() {
            var container = this._container;
            this._fadeAnimated = this.options.fadeAnimation && Browser.any3d;
            addClass(container, "leaflet-container" + (Browser.touch ? " leaflet-touch" : "") + (Browser.retina ? " leaflet-retina" : "") + (Browser.ielt9 ? " leaflet-oldie" : "") + (Browser.safari ? " leaflet-safari" : "") + (this._fadeAnimated ? " leaflet-fade-anim" : ""));
            var position = getStyle(container, "position");
            if (position !== "absolute" && position !== "relative" && position !== "fixed" && position !== "sticky") {
              container.style.position = "relative";
            }
            this._initPanes();
            if (this._initControlPos) {
              this._initControlPos();
            }
          },
          _initPanes: function() {
            var panes = this._panes = {};
            this._paneRenderers = {};
            this._mapPane = this.createPane("mapPane", this._container);
            setPosition(this._mapPane, new Point(0, 0));
            this.createPane("tilePane");
            this.createPane("overlayPane");
            this.createPane("shadowPane");
            this.createPane("markerPane");
            this.createPane("tooltipPane");
            this.createPane("popupPane");
            if (!this.options.markerZoomAnimation) {
              addClass(panes.markerPane, "leaflet-zoom-hide");
              addClass(panes.shadowPane, "leaflet-zoom-hide");
            }
          },
          // private methods that modify map state
          // @section Map state change events
          _resetView: function(center, zoom2, noMoveStart) {
            setPosition(this._mapPane, new Point(0, 0));
            var loading = !this._loaded;
            this._loaded = true;
            zoom2 = this._limitZoom(zoom2);
            this.fire("viewprereset");
            var zoomChanged = this._zoom !== zoom2;
            this._moveStart(zoomChanged, noMoveStart)._move(center, zoom2)._moveEnd(zoomChanged);
            this.fire("viewreset");
            if (loading) {
              this.fire("load");
            }
          },
          _moveStart: function(zoomChanged, noMoveStart) {
            if (zoomChanged) {
              this.fire("zoomstart");
            }
            if (!noMoveStart) {
              this.fire("movestart");
            }
            return this;
          },
          _move: function(center, zoom2, data, supressEvent) {
            if (zoom2 === void 0) {
              zoom2 = this._zoom;
            }
            var zoomChanged = this._zoom !== zoom2;
            this._zoom = zoom2;
            this._lastCenter = center;
            this._pixelOrigin = this._getNewPixelOrigin(center);
            if (!supressEvent) {
              if (zoomChanged || data && data.pinch) {
                this.fire("zoom", data);
              }
              this.fire("move", data);
            } else if (data && data.pinch) {
              this.fire("zoom", data);
            }
            return this;
          },
          _moveEnd: function(zoomChanged) {
            if (zoomChanged) {
              this.fire("zoomend");
            }
            return this.fire("moveend");
          },
          _stop: function() {
            cancelAnimFrame(this._flyToFrame);
            if (this._panAnim) {
              this._panAnim.stop();
            }
            return this;
          },
          _rawPanBy: function(offset) {
            setPosition(this._mapPane, this._getMapPanePos().subtract(offset));
          },
          _getZoomSpan: function() {
            return this.getMaxZoom() - this.getMinZoom();
          },
          _panInsideMaxBounds: function() {
            if (!this._enforcingBounds) {
              this.panInsideBounds(this.options.maxBounds);
            }
          },
          _checkIfLoaded: function() {
            if (!this._loaded) {
              throw new Error("Set map center and zoom first.");
            }
          },
          // DOM event handling
          // @section Interaction events
          _initEvents: function(remove2) {
            this._targets = {};
            this._targets[stamp(this._container)] = this;
            var onOff = remove2 ? off : on;
            onOff(this._container, "click dblclick mousedown mouseup mouseover mouseout mousemove contextmenu keypress keydown keyup", this._handleDOMEvent, this);
            if (this.options.trackResize) {
              onOff(window, "resize", this._onResize, this);
            }
            if (Browser.any3d && this.options.transform3DLimit) {
              (remove2 ? this.off : this.on).call(this, "moveend", this._onMoveEnd);
            }
          },
          _onResize: function() {
            cancelAnimFrame(this._resizeRequest);
            this._resizeRequest = requestAnimFrame(
              function() {
                this.invalidateSize({ debounceMoveend: true });
              },
              this
            );
          },
          _onScroll: function() {
            this._container.scrollTop = 0;
            this._container.scrollLeft = 0;
          },
          _onMoveEnd: function() {
            var pos = this._getMapPanePos();
            if (Math.max(Math.abs(pos.x), Math.abs(pos.y)) >= this.options.transform3DLimit) {
              this._resetView(this.getCenter(), this.getZoom());
            }
          },
          _findEventTargets: function(e3, type) {
            var targets = [], target, isHover = type === "mouseout" || type === "mouseover", src = e3.target || e3.srcElement, dragging = false;
            while (src) {
              target = this._targets[stamp(src)];
              if (target && (type === "click" || type === "preclick") && this._draggableMoved(target)) {
                dragging = true;
                break;
              }
              if (target && target.listens(type, true)) {
                if (isHover && !isExternalTarget(src, e3)) {
                  break;
                }
                targets.push(target);
                if (isHover) {
                  break;
                }
              }
              if (src === this._container) {
                break;
              }
              src = src.parentNode;
            }
            if (!targets.length && !dragging && !isHover && this.listens(type, true)) {
              targets = [this];
            }
            return targets;
          },
          _isClickDisabled: function(el) {
            while (el && el !== this._container) {
              if (el["_leaflet_disable_click"]) {
                return true;
              }
              el = el.parentNode;
            }
          },
          _handleDOMEvent: function(e3) {
            var el = e3.target || e3.srcElement;
            if (!this._loaded || el["_leaflet_disable_events"] || e3.type === "click" && this._isClickDisabled(el)) {
              return;
            }
            var type = e3.type;
            if (type === "mousedown") {
              preventOutline(el);
            }
            this._fireDOMEvent(e3, type);
          },
          _mouseEvents: ["click", "dblclick", "mouseover", "mouseout", "contextmenu"],
          _fireDOMEvent: function(e3, type, canvasTargets) {
            if (e3.type === "click") {
              var synth = extend({}, e3);
              synth.type = "preclick";
              this._fireDOMEvent(synth, synth.type, canvasTargets);
            }
            var targets = this._findEventTargets(e3, type);
            if (canvasTargets) {
              var filtered = [];
              for (var i4 = 0; i4 < canvasTargets.length; i4++) {
                if (canvasTargets[i4].listens(type, true)) {
                  filtered.push(canvasTargets[i4]);
                }
              }
              targets = filtered.concat(targets);
            }
            if (!targets.length) {
              return;
            }
            if (type === "contextmenu") {
              preventDefault(e3);
            }
            var target = targets[0];
            var data = {
              originalEvent: e3
            };
            if (e3.type !== "keypress" && e3.type !== "keydown" && e3.type !== "keyup") {
              var isMarker = target.getLatLng && (!target._radius || target._radius <= 10);
              data.containerPoint = isMarker ? this.latLngToContainerPoint(target.getLatLng()) : this.mouseEventToContainerPoint(e3);
              data.layerPoint = this.containerPointToLayerPoint(data.containerPoint);
              data.latlng = isMarker ? target.getLatLng() : this.layerPointToLatLng(data.layerPoint);
            }
            for (i4 = 0; i4 < targets.length; i4++) {
              targets[i4].fire(type, data, true);
              if (data.originalEvent._stopped || targets[i4].options.bubblingMouseEvents === false && indexOf(this._mouseEvents, type) !== -1) {
                return;
              }
            }
          },
          _draggableMoved: function(obj) {
            obj = obj.dragging && obj.dragging.enabled() ? obj : this;
            return obj.dragging && obj.dragging.moved() || this.boxZoom && this.boxZoom.moved();
          },
          _clearHandlers: function() {
            for (var i4 = 0, len = this._handlers.length; i4 < len; i4++) {
              this._handlers[i4].disable();
            }
          },
          // @section Other Methods
          // @method whenReady(fn: Function, context?: Object): this
          // Runs the given function `fn` when the map gets initialized with
          // a view (center and zoom) and at least one layer, or immediately
          // if it's already initialized, optionally passing a function context.
          whenReady: function(callback, context) {
            if (this._loaded) {
              callback.call(context || this, { target: this });
            } else {
              this.on("load", callback, context);
            }
            return this;
          },
          // private methods for getting map state
          _getMapPanePos: function() {
            return getPosition(this._mapPane) || new Point(0, 0);
          },
          _moved: function() {
            var pos = this._getMapPanePos();
            return pos && !pos.equals([0, 0]);
          },
          _getTopLeftPoint: function(center, zoom2) {
            var pixelOrigin = center && zoom2 !== void 0 ? this._getNewPixelOrigin(center, zoom2) : this.getPixelOrigin();
            return pixelOrigin.subtract(this._getMapPanePos());
          },
          _getNewPixelOrigin: function(center, zoom2) {
            var viewHalf = this.getSize()._divideBy(2);
            return this.project(center, zoom2)._subtract(viewHalf)._add(this._getMapPanePos())._round();
          },
          _latLngToNewLayerPoint: function(latlng, zoom2, center) {
            var topLeft = this._getNewPixelOrigin(center, zoom2);
            return this.project(latlng, zoom2)._subtract(topLeft);
          },
          _latLngBoundsToNewLayerBounds: function(latLngBounds, zoom2, center) {
            var topLeft = this._getNewPixelOrigin(center, zoom2);
            return toBounds([
              this.project(latLngBounds.getSouthWest(), zoom2)._subtract(topLeft),
              this.project(latLngBounds.getNorthWest(), zoom2)._subtract(topLeft),
              this.project(latLngBounds.getSouthEast(), zoom2)._subtract(topLeft),
              this.project(latLngBounds.getNorthEast(), zoom2)._subtract(topLeft)
            ]);
          },
          // layer point of the current center
          _getCenterLayerPoint: function() {
            return this.containerPointToLayerPoint(this.getSize()._divideBy(2));
          },
          // offset of the specified place to the current center in pixels
          _getCenterOffset: function(latlng) {
            return this.latLngToLayerPoint(latlng).subtract(this._getCenterLayerPoint());
          },
          // adjust center for view to get inside bounds
          _limitCenter: function(center, zoom2, bounds) {
            if (!bounds) {
              return center;
            }
            var centerPoint = this.project(center, zoom2), viewHalf = this.getSize().divideBy(2), viewBounds = new Bounds(centerPoint.subtract(viewHalf), centerPoint.add(viewHalf)), offset = this._getBoundsOffset(viewBounds, bounds, zoom2);
            if (Math.abs(offset.x) <= 1 && Math.abs(offset.y) <= 1) {
              return center;
            }
            return this.unproject(centerPoint.add(offset), zoom2);
          },
          // adjust offset for view to get inside bounds
          _limitOffset: function(offset, bounds) {
            if (!bounds) {
              return offset;
            }
            var viewBounds = this.getPixelBounds(), newBounds = new Bounds(viewBounds.min.add(offset), viewBounds.max.add(offset));
            return offset.add(this._getBoundsOffset(newBounds, bounds));
          },
          // returns offset needed for pxBounds to get inside maxBounds at a specified zoom
          _getBoundsOffset: function(pxBounds, maxBounds, zoom2) {
            var projectedMaxBounds = toBounds(
              this.project(maxBounds.getNorthEast(), zoom2),
              this.project(maxBounds.getSouthWest(), zoom2)
            ), minOffset = projectedMaxBounds.min.subtract(pxBounds.min), maxOffset = projectedMaxBounds.max.subtract(pxBounds.max), dx = this._rebound(minOffset.x, -maxOffset.x), dy = this._rebound(minOffset.y, -maxOffset.y);
            return new Point(dx, dy);
          },
          _rebound: function(left, right) {
            return left + right > 0 ? Math.round(left - right) / 2 : Math.max(0, Math.ceil(left)) - Math.max(0, Math.floor(right));
          },
          _limitZoom: function(zoom2) {
            var min = this.getMinZoom(), max = this.getMaxZoom(), snap = Browser.any3d ? this.options.zoomSnap : 1;
            if (snap) {
              zoom2 = Math.round(zoom2 / snap) * snap;
            }
            return Math.max(min, Math.min(max, zoom2));
          },
          _onPanTransitionStep: function() {
            this.fire("move");
          },
          _onPanTransitionEnd: function() {
            removeClass(this._mapPane, "leaflet-pan-anim");
            this.fire("moveend");
          },
          _tryAnimatedPan: function(center, options) {
            var offset = this._getCenterOffset(center)._trunc();
            if ((options && options.animate) !== true && !this.getSize().contains(offset)) {
              return false;
            }
            this.panBy(offset, options);
            return true;
          },
          _createAnimProxy: function() {
            var proxy = this._proxy = create$1("div", "leaflet-proxy leaflet-zoom-animated");
            this._panes.mapPane.appendChild(proxy);
            this.on("zoomanim", function(e3) {
              var prop = TRANSFORM, transform = this._proxy.style[prop];
              setTransform(this._proxy, this.project(e3.center, e3.zoom), this.getZoomScale(e3.zoom, 1));
              if (transform === this._proxy.style[prop] && this._animatingZoom) {
                this._onZoomTransitionEnd();
              }
            }, this);
            this.on("load moveend", this._animMoveEnd, this);
            this._on("unload", this._destroyAnimProxy, this);
          },
          _destroyAnimProxy: function() {
            remove(this._proxy);
            this.off("load moveend", this._animMoveEnd, this);
            delete this._proxy;
          },
          _animMoveEnd: function() {
            var c3 = this.getCenter(), z3 = this.getZoom();
            setTransform(this._proxy, this.project(c3, z3), this.getZoomScale(z3, 1));
          },
          _catchTransitionEnd: function(e3) {
            if (this._animatingZoom && e3.propertyName.indexOf("transform") >= 0) {
              this._onZoomTransitionEnd();
            }
          },
          _nothingToAnimate: function() {
            return !this._container.getElementsByClassName("leaflet-zoom-animated").length;
          },
          _tryAnimatedZoom: function(center, zoom2, options) {
            if (this._animatingZoom) {
              return true;
            }
            options = options || {};
            if (!this._zoomAnimated || options.animate === false || this._nothingToAnimate() || Math.abs(zoom2 - this._zoom) > this.options.zoomAnimationThreshold) {
              return false;
            }
            var scale2 = this.getZoomScale(zoom2), offset = this._getCenterOffset(center)._divideBy(1 - 1 / scale2);
            if (options.animate !== true && !this.getSize().contains(offset)) {
              return false;
            }
            requestAnimFrame(function() {
              this._moveStart(true, options.noMoveStart || false)._animateZoom(center, zoom2, true);
            }, this);
            return true;
          },
          _animateZoom: function(center, zoom2, startAnim, noUpdate) {
            if (!this._mapPane) {
              return;
            }
            if (startAnim) {
              this._animatingZoom = true;
              this._animateToCenter = center;
              this._animateToZoom = zoom2;
              addClass(this._mapPane, "leaflet-zoom-anim");
            }
            this.fire("zoomanim", {
              center,
              zoom: zoom2,
              noUpdate
            });
            if (!this._tempFireZoomEvent) {
              this._tempFireZoomEvent = this._zoom !== this._animateToZoom;
            }
            this._move(this._animateToCenter, this._animateToZoom, void 0, true);
            setTimeout(bind(this._onZoomTransitionEnd, this), 250);
          },
          _onZoomTransitionEnd: function() {
            if (!this._animatingZoom) {
              return;
            }
            if (this._mapPane) {
              removeClass(this._mapPane, "leaflet-zoom-anim");
            }
            this._animatingZoom = false;
            this._move(this._animateToCenter, this._animateToZoom, void 0, true);
            if (this._tempFireZoomEvent) {
              this.fire("zoom");
            }
            delete this._tempFireZoomEvent;
            this.fire("move");
            this._moveEnd(true);
          }
        });
        function createMap(id, options) {
          return new Map2(id, options);
        }
        var Control = Class.extend({
          // @section
          // @aka Control Options
          options: {
            // @option position: String = 'topright'
            // The position of the control (one of the map corners). Possible values are `'topleft'`,
            // `'topright'`, `'bottomleft'` or `'bottomright'`
            position: "topright"
          },
          initialize: function(options) {
            setOptions(this, options);
          },
          /* @section
           * Classes extending L.Control will inherit the following methods:
           *
           * @method getPosition: string
           * Returns the position of the control.
           */
          getPosition: function() {
            return this.options.position;
          },
          // @method setPosition(position: string): this
          // Sets the position of the control.
          setPosition: function(position) {
            var map = this._map;
            if (map) {
              map.removeControl(this);
            }
            this.options.position = position;
            if (map) {
              map.addControl(this);
            }
            return this;
          },
          // @method getContainer: HTMLElement
          // Returns the HTMLElement that contains the control.
          getContainer: function() {
            return this._container;
          },
          // @method addTo(map: Map): this
          // Adds the control to the given map.
          addTo: function(map) {
            this.remove();
            this._map = map;
            var container = this._container = this.onAdd(map), pos = this.getPosition(), corner = map._controlCorners[pos];
            addClass(container, "leaflet-control");
            if (pos.indexOf("bottom") !== -1) {
              corner.insertBefore(container, corner.firstChild);
            } else {
              corner.appendChild(container);
            }
            this._map.on("unload", this.remove, this);
            return this;
          },
          // @method remove: this
          // Removes the control from the map it is currently active on.
          remove: function() {
            if (!this._map) {
              return this;
            }
            remove(this._container);
            if (this.onRemove) {
              this.onRemove(this._map);
            }
            this._map.off("unload", this.remove, this);
            this._map = null;
            return this;
          },
          _refocusOnMap: function(e3) {
            if (this._map && e3 && e3.screenX > 0 && e3.screenY > 0) {
              this._map.getContainer().focus();
            }
          }
        });
        var control = function(options) {
          return new Control(options);
        };
        Map2.include({
          // @method addControl(control: Control): this
          // Adds the given control to the map
          addControl: function(control2) {
            control2.addTo(this);
            return this;
          },
          // @method removeControl(control: Control): this
          // Removes the given control from the map
          removeControl: function(control2) {
            control2.remove();
            return this;
          },
          _initControlPos: function() {
            var corners = this._controlCorners = {}, l3 = "leaflet-", container = this._controlContainer = create$1("div", l3 + "control-container", this._container);
            function createCorner(vSide, hSide) {
              var className = l3 + vSide + " " + l3 + hSide;
              corners[vSide + hSide] = create$1("div", className, container);
            }
            createCorner("top", "left");
            createCorner("top", "right");
            createCorner("bottom", "left");
            createCorner("bottom", "right");
          },
          _clearControlPos: function() {
            for (var i4 in this._controlCorners) {
              remove(this._controlCorners[i4]);
            }
            remove(this._controlContainer);
            delete this._controlCorners;
            delete this._controlContainer;
          }
        });
        var Layers = Control.extend({
          // @section
          // @aka Control.Layers options
          options: {
            // @option collapsed: Boolean = true
            // If `true`, the control will be collapsed into an icon and expanded on mouse hover, touch, or keyboard activation.
            collapsed: true,
            position: "topright",
            // @option autoZIndex: Boolean = true
            // If `true`, the control will assign zIndexes in increasing order to all of its layers so that the order is preserved when switching them on/off.
            autoZIndex: true,
            // @option hideSingleBase: Boolean = false
            // If `true`, the base layers in the control will be hidden when there is only one.
            hideSingleBase: false,
            // @option sortLayers: Boolean = false
            // Whether to sort the layers. When `false`, layers will keep the order
            // in which they were added to the control.
            sortLayers: false,
            // @option sortFunction: Function = *
            // A [compare function](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
            // that will be used for sorting the layers, when `sortLayers` is `true`.
            // The function receives both the `L.Layer` instances and their names, as in
            // `sortFunction(layerA, layerB, nameA, nameB)`.
            // By default, it sorts layers alphabetically by their name.
            sortFunction: function(layerA, layerB, nameA, nameB) {
              return nameA < nameB ? -1 : nameB < nameA ? 1 : 0;
            }
          },
          initialize: function(baseLayers, overlays, options) {
            setOptions(this, options);
            this._layerControlInputs = [];
            this._layers = [];
            this._lastZIndex = 0;
            this._handlingClick = false;
            this._preventClick = false;
            for (var i4 in baseLayers) {
              this._addLayer(baseLayers[i4], i4);
            }
            for (i4 in overlays) {
              this._addLayer(overlays[i4], i4, true);
            }
          },
          onAdd: function(map) {
            this._initLayout();
            this._update();
            this._map = map;
            map.on("zoomend", this._checkDisabledLayers, this);
            for (var i4 = 0; i4 < this._layers.length; i4++) {
              this._layers[i4].layer.on("add remove", this._onLayerChange, this);
            }
            return this._container;
          },
          addTo: function(map) {
            Control.prototype.addTo.call(this, map);
            return this._expandIfNotCollapsed();
          },
          onRemove: function() {
            this._map.off("zoomend", this._checkDisabledLayers, this);
            for (var i4 = 0; i4 < this._layers.length; i4++) {
              this._layers[i4].layer.off("add remove", this._onLayerChange, this);
            }
          },
          // @method addBaseLayer(layer: Layer, name: String): this
          // Adds a base layer (radio button entry) with the given name to the control.
          addBaseLayer: function(layer, name) {
            this._addLayer(layer, name);
            return this._map ? this._update() : this;
          },
          // @method addOverlay(layer: Layer, name: String): this
          // Adds an overlay (checkbox entry) with the given name to the control.
          addOverlay: function(layer, name) {
            this._addLayer(layer, name, true);
            return this._map ? this._update() : this;
          },
          // @method removeLayer(layer: Layer): this
          // Remove the given layer from the control.
          removeLayer: function(layer) {
            layer.off("add remove", this._onLayerChange, this);
            var obj = this._getLayer(stamp(layer));
            if (obj) {
              this._layers.splice(this._layers.indexOf(obj), 1);
            }
            return this._map ? this._update() : this;
          },
          // @method expand(): this
          // Expand the control container if collapsed.
          expand: function() {
            addClass(this._container, "leaflet-control-layers-expanded");
            this._section.style.height = null;
            var acceptableHeight = this._map.getSize().y - (this._container.offsetTop + 50);
            if (acceptableHeight < this._section.clientHeight) {
              addClass(this._section, "leaflet-control-layers-scrollbar");
              this._section.style.height = acceptableHeight + "px";
            } else {
              removeClass(this._section, "leaflet-control-layers-scrollbar");
            }
            this._checkDisabledLayers();
            return this;
          },
          // @method collapse(): this
          // Collapse the control container if expanded.
          collapse: function() {
            removeClass(this._container, "leaflet-control-layers-expanded");
            return this;
          },
          _initLayout: function() {
            var className = "leaflet-control-layers", container = this._container = create$1("div", className), collapsed = this.options.collapsed;
            container.setAttribute("aria-haspopup", true);
            disableClickPropagation(container);
            disableScrollPropagation(container);
            var section = this._section = create$1("section", className + "-list");
            if (collapsed) {
              this._map.on("click", this.collapse, this);
              on(container, {
                mouseenter: this._expandSafely,
                mouseleave: this.collapse
              }, this);
            }
            var link = this._layersLink = create$1("a", className + "-toggle", container);
            link.href = "#";
            link.title = "Layers";
            link.setAttribute("role", "button");
            on(link, {
              keydown: function(e3) {
                if (e3.keyCode === 13) {
                  this._expandSafely();
                }
              },
              // Certain screen readers intercept the key event and instead send a click event
              click: function(e3) {
                preventDefault(e3);
                this._expandSafely();
              }
            }, this);
            if (!collapsed) {
              this.expand();
            }
            this._baseLayersList = create$1("div", className + "-base", section);
            this._separator = create$1("div", className + "-separator", section);
            this._overlaysList = create$1("div", className + "-overlays", section);
            container.appendChild(section);
          },
          _getLayer: function(id) {
            for (var i4 = 0; i4 < this._layers.length; i4++) {
              if (this._layers[i4] && stamp(this._layers[i4].layer) === id) {
                return this._layers[i4];
              }
            }
          },
          _addLayer: function(layer, name, overlay) {
            if (this._map) {
              layer.on("add remove", this._onLayerChange, this);
            }
            this._layers.push({
              layer,
              name,
              overlay
            });
            if (this.options.sortLayers) {
              this._layers.sort(bind(function(a3, b2) {
                return this.options.sortFunction(a3.layer, b2.layer, a3.name, b2.name);
              }, this));
            }
            if (this.options.autoZIndex && layer.setZIndex) {
              this._lastZIndex++;
              layer.setZIndex(this._lastZIndex);
            }
            this._expandIfNotCollapsed();
          },
          _update: function() {
            if (!this._container) {
              return this;
            }
            empty(this._baseLayersList);
            empty(this._overlaysList);
            this._layerControlInputs = [];
            var baseLayersPresent, overlaysPresent, i4, obj, baseLayersCount = 0;
            for (i4 = 0; i4 < this._layers.length; i4++) {
              obj = this._layers[i4];
              this._addItem(obj);
              overlaysPresent = overlaysPresent || obj.overlay;
              baseLayersPresent = baseLayersPresent || !obj.overlay;
              baseLayersCount += !obj.overlay ? 1 : 0;
            }
            if (this.options.hideSingleBase) {
              baseLayersPresent = baseLayersPresent && baseLayersCount > 1;
              this._baseLayersList.style.display = baseLayersPresent ? "" : "none";
            }
            this._separator.style.display = overlaysPresent && baseLayersPresent ? "" : "none";
            return this;
          },
          _onLayerChange: function(e3) {
            if (!this._handlingClick) {
              this._update();
            }
            var obj = this._getLayer(stamp(e3.target));
            var type = obj.overlay ? e3.type === "add" ? "overlayadd" : "overlayremove" : e3.type === "add" ? "baselayerchange" : null;
            if (type) {
              this._map.fire(type, obj);
            }
          },
          // IE7 bugs out if you create a radio dynamically, so you have to do it this hacky way (see https://stackoverflow.com/a/119079)
          _createRadioElement: function(name, checked) {
            var radioHtml = '<input type="radio" class="leaflet-control-layers-selector" name="' + name + '"' + (checked ? ' checked="checked"' : "") + "/>";
            var radioFragment = document.createElement("div");
            radioFragment.innerHTML = radioHtml;
            return radioFragment.firstChild;
          },
          _addItem: function(obj) {
            var label = document.createElement("label"), checked = this._map.hasLayer(obj.layer), input;
            if (obj.overlay) {
              input = document.createElement("input");
              input.type = "checkbox";
              input.className = "leaflet-control-layers-selector";
              input.defaultChecked = checked;
            } else {
              input = this._createRadioElement("leaflet-base-layers_" + stamp(this), checked);
            }
            this._layerControlInputs.push(input);
            input.layerId = stamp(obj.layer);
            on(input, "click", this._onInputClick, this);
            var name = document.createElement("span");
            name.innerHTML = " " + obj.name;
            var holder = document.createElement("span");
            label.appendChild(holder);
            holder.appendChild(input);
            holder.appendChild(name);
            var container = obj.overlay ? this._overlaysList : this._baseLayersList;
            container.appendChild(label);
            this._checkDisabledLayers();
            return label;
          },
          _onInputClick: function() {
            if (this._preventClick) {
              return;
            }
            var inputs = this._layerControlInputs, input, layer;
            var addedLayers = [], removedLayers = [];
            this._handlingClick = true;
            for (var i4 = inputs.length - 1; i4 >= 0; i4--) {
              input = inputs[i4];
              layer = this._getLayer(input.layerId).layer;
              if (input.checked) {
                addedLayers.push(layer);
              } else if (!input.checked) {
                removedLayers.push(layer);
              }
            }
            for (i4 = 0; i4 < removedLayers.length; i4++) {
              if (this._map.hasLayer(removedLayers[i4])) {
                this._map.removeLayer(removedLayers[i4]);
              }
            }
            for (i4 = 0; i4 < addedLayers.length; i4++) {
              if (!this._map.hasLayer(addedLayers[i4])) {
                this._map.addLayer(addedLayers[i4]);
              }
            }
            this._handlingClick = false;
            this._refocusOnMap();
          },
          _checkDisabledLayers: function() {
            var inputs = this._layerControlInputs, input, layer, zoom2 = this._map.getZoom();
            for (var i4 = inputs.length - 1; i4 >= 0; i4--) {
              input = inputs[i4];
              layer = this._getLayer(input.layerId).layer;
              input.disabled = layer.options.minZoom !== void 0 && zoom2 < layer.options.minZoom || layer.options.maxZoom !== void 0 && zoom2 > layer.options.maxZoom;
            }
          },
          _expandIfNotCollapsed: function() {
            if (this._map && !this.options.collapsed) {
              this.expand();
            }
            return this;
          },
          _expandSafely: function() {
            var section = this._section;
            this._preventClick = true;
            on(section, "click", preventDefault);
            this.expand();
            var that = this;
            setTimeout(function() {
              off(section, "click", preventDefault);
              that._preventClick = false;
            });
          }
        });
        var layers = function(baseLayers, overlays, options) {
          return new Layers(baseLayers, overlays, options);
        };
        var Zoom = Control.extend({
          // @section
          // @aka Control.Zoom options
          options: {
            position: "topleft",
            // @option zoomInText: String = '<span aria-hidden="true">+</span>'
            // The text set on the 'zoom in' button.
            zoomInText: '<span aria-hidden="true">+</span>',
            // @option zoomInTitle: String = 'Zoom in'
            // The title set on the 'zoom in' button.
            zoomInTitle: "Zoom in",
            // @option zoomOutText: String = '<span aria-hidden="true">&#x2212;</span>'
            // The text set on the 'zoom out' button.
            zoomOutText: '<span aria-hidden="true">&#x2212;</span>',
            // @option zoomOutTitle: String = 'Zoom out'
            // The title set on the 'zoom out' button.
            zoomOutTitle: "Zoom out"
          },
          onAdd: function(map) {
            var zoomName = "leaflet-control-zoom", container = create$1("div", zoomName + " leaflet-bar"), options = this.options;
            this._zoomInButton = this._createButton(
              options.zoomInText,
              options.zoomInTitle,
              zoomName + "-in",
              container,
              this._zoomIn
            );
            this._zoomOutButton = this._createButton(
              options.zoomOutText,
              options.zoomOutTitle,
              zoomName + "-out",
              container,
              this._zoomOut
            );
            this._updateDisabled();
            map.on("zoomend zoomlevelschange", this._updateDisabled, this);
            return container;
          },
          onRemove: function(map) {
            map.off("zoomend zoomlevelschange", this._updateDisabled, this);
          },
          disable: function() {
            this._disabled = true;
            this._updateDisabled();
            return this;
          },
          enable: function() {
            this._disabled = false;
            this._updateDisabled();
            return this;
          },
          _zoomIn: function(e3) {
            if (!this._disabled && this._map._zoom < this._map.getMaxZoom()) {
              this._map.zoomIn(this._map.options.zoomDelta * (e3.shiftKey ? 3 : 1));
            }
          },
          _zoomOut: function(e3) {
            if (!this._disabled && this._map._zoom > this._map.getMinZoom()) {
              this._map.zoomOut(this._map.options.zoomDelta * (e3.shiftKey ? 3 : 1));
            }
          },
          _createButton: function(html, title, className, container, fn) {
            var link = create$1("a", className, container);
            link.innerHTML = html;
            link.href = "#";
            link.title = title;
            link.setAttribute("role", "button");
            link.setAttribute("aria-label", title);
            disableClickPropagation(link);
            on(link, "click", stop);
            on(link, "click", fn, this);
            on(link, "click", this._refocusOnMap, this);
            return link;
          },
          _updateDisabled: function() {
            var map = this._map, className = "leaflet-disabled";
            removeClass(this._zoomInButton, className);
            removeClass(this._zoomOutButton, className);
            this._zoomInButton.setAttribute("aria-disabled", "false");
            this._zoomOutButton.setAttribute("aria-disabled", "false");
            if (this._disabled || map._zoom === map.getMinZoom()) {
              addClass(this._zoomOutButton, className);
              this._zoomOutButton.setAttribute("aria-disabled", "true");
            }
            if (this._disabled || map._zoom === map.getMaxZoom()) {
              addClass(this._zoomInButton, className);
              this._zoomInButton.setAttribute("aria-disabled", "true");
            }
          }
        });
        Map2.mergeOptions({
          zoomControl: true
        });
        Map2.addInitHook(function() {
          if (this.options.zoomControl) {
            this.zoomControl = new Zoom();
            this.addControl(this.zoomControl);
          }
        });
        var zoom = function(options) {
          return new Zoom(options);
        };
        var Scale = Control.extend({
          // @section
          // @aka Control.Scale options
          options: {
            position: "bottomleft",
            // @option maxWidth: Number = 100
            // Maximum width of the control in pixels. The width is set dynamically to show round values (e.g. 100, 200, 500).
            maxWidth: 100,
            // @option metric: Boolean = True
            // Whether to show the metric scale line (m/km).
            metric: true,
            // @option imperial: Boolean = True
            // Whether to show the imperial scale line (mi/ft).
            imperial: true
            // @option updateWhenIdle: Boolean = false
            // If `true`, the control is updated on [`moveend`](#map-moveend), otherwise it's always up-to-date (updated on [`move`](#map-move)).
          },
          onAdd: function(map) {
            var className = "leaflet-control-scale", container = create$1("div", className), options = this.options;
            this._addScales(options, className + "-line", container);
            map.on(options.updateWhenIdle ? "moveend" : "move", this._update, this);
            map.whenReady(this._update, this);
            return container;
          },
          onRemove: function(map) {
            map.off(this.options.updateWhenIdle ? "moveend" : "move", this._update, this);
          },
          _addScales: function(options, className, container) {
            if (options.metric) {
              this._mScale = create$1("div", className, container);
            }
            if (options.imperial) {
              this._iScale = create$1("div", className, container);
            }
          },
          _update: function() {
            var map = this._map, y3 = map.getSize().y / 2;
            var maxMeters = map.distance(
              map.containerPointToLatLng([0, y3]),
              map.containerPointToLatLng([this.options.maxWidth, y3])
            );
            this._updateScales(maxMeters);
          },
          _updateScales: function(maxMeters) {
            if (this.options.metric && maxMeters) {
              this._updateMetric(maxMeters);
            }
            if (this.options.imperial && maxMeters) {
              this._updateImperial(maxMeters);
            }
          },
          _updateMetric: function(maxMeters) {
            var meters = this._getRoundNum(maxMeters), label = meters < 1e3 ? meters + " m" : meters / 1e3 + " km";
            this._updateScale(this._mScale, label, meters / maxMeters);
          },
          _updateImperial: function(maxMeters) {
            var maxFeet = maxMeters * 3.2808399, maxMiles, miles, feet;
            if (maxFeet > 5280) {
              maxMiles = maxFeet / 5280;
              miles = this._getRoundNum(maxMiles);
              this._updateScale(this._iScale, miles + " mi", miles / maxMiles);
            } else {
              feet = this._getRoundNum(maxFeet);
              this._updateScale(this._iScale, feet + " ft", feet / maxFeet);
            }
          },
          _updateScale: function(scale2, text, ratio) {
            scale2.style.width = Math.round(this.options.maxWidth * ratio) + "px";
            scale2.innerHTML = text;
          },
          _getRoundNum: function(num) {
            var pow10 = Math.pow(10, (Math.floor(num) + "").length - 1), d3 = num / pow10;
            d3 = d3 >= 10 ? 10 : d3 >= 5 ? 5 : d3 >= 3 ? 3 : d3 >= 2 ? 2 : 1;
            return pow10 * d3;
          }
        });
        var scale = function(options) {
          return new Scale(options);
        };
        var ukrainianFlag = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8" class="leaflet-attribution-flag"><path fill="#4C7BE1" d="M0 0h12v4H0z"/><path fill="#FFD500" d="M0 4h12v3H0z"/><path fill="#E0BC00" d="M0 7h12v1H0z"/></svg>';
        var Attribution = Control.extend({
          // @section
          // @aka Control.Attribution options
          options: {
            position: "bottomright",
            // @option prefix: String|false = 'Leaflet'
            // The HTML text shown before the attributions. Pass `false` to disable.
            prefix: '<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">' + (Browser.inlineSvg ? ukrainianFlag + " " : "") + "Leaflet</a>"
          },
          initialize: function(options) {
            setOptions(this, options);
            this._attributions = {};
          },
          onAdd: function(map) {
            map.attributionControl = this;
            this._container = create$1("div", "leaflet-control-attribution");
            disableClickPropagation(this._container);
            for (var i4 in map._layers) {
              if (map._layers[i4].getAttribution) {
                this.addAttribution(map._layers[i4].getAttribution());
              }
            }
            this._update();
            map.on("layeradd", this._addAttribution, this);
            return this._container;
          },
          onRemove: function(map) {
            map.off("layeradd", this._addAttribution, this);
          },
          _addAttribution: function(ev) {
            if (ev.layer.getAttribution) {
              this.addAttribution(ev.layer.getAttribution());
              ev.layer.once("remove", function() {
                this.removeAttribution(ev.layer.getAttribution());
              }, this);
            }
          },
          // @method setPrefix(prefix: String|false): this
          // The HTML text shown before the attributions. Pass `false` to disable.
          setPrefix: function(prefix) {
            this.options.prefix = prefix;
            this._update();
            return this;
          },
          // @method addAttribution(text: String): this
          // Adds an attribution text (e.g. `'&copy; OpenStreetMap contributors'`).
          addAttribution: function(text) {
            if (!text) {
              return this;
            }
            if (!this._attributions[text]) {
              this._attributions[text] = 0;
            }
            this._attributions[text]++;
            this._update();
            return this;
          },
          // @method removeAttribution(text: String): this
          // Removes an attribution text.
          removeAttribution: function(text) {
            if (!text) {
              return this;
            }
            if (this._attributions[text]) {
              this._attributions[text]--;
              this._update();
            }
            return this;
          },
          _update: function() {
            if (!this._map) {
              return;
            }
            var attribs = [];
            for (var i4 in this._attributions) {
              if (this._attributions[i4]) {
                attribs.push(i4);
              }
            }
            var prefixAndAttribs = [];
            if (this.options.prefix) {
              prefixAndAttribs.push(this.options.prefix);
            }
            if (attribs.length) {
              prefixAndAttribs.push(attribs.join(", "));
            }
            this._container.innerHTML = prefixAndAttribs.join(' <span aria-hidden="true">|</span> ');
          }
        });
        Map2.mergeOptions({
          attributionControl: true
        });
        Map2.addInitHook(function() {
          if (this.options.attributionControl) {
            new Attribution().addTo(this);
          }
        });
        var attribution = function(options) {
          return new Attribution(options);
        };
        Control.Layers = Layers;
        Control.Zoom = Zoom;
        Control.Scale = Scale;
        Control.Attribution = Attribution;
        control.layers = layers;
        control.zoom = zoom;
        control.scale = scale;
        control.attribution = attribution;
        var Handler = Class.extend({
          initialize: function(map) {
            this._map = map;
          },
          // @method enable(): this
          // Enables the handler
          enable: function() {
            if (this._enabled) {
              return this;
            }
            this._enabled = true;
            this.addHooks();
            return this;
          },
          // @method disable(): this
          // Disables the handler
          disable: function() {
            if (!this._enabled) {
              return this;
            }
            this._enabled = false;
            this.removeHooks();
            return this;
          },
          // @method enabled(): Boolean
          // Returns `true` if the handler is enabled
          enabled: function() {
            return !!this._enabled;
          }
          // @section Extension methods
          // Classes inheriting from `Handler` must implement the two following methods:
          // @method addHooks()
          // Called when the handler is enabled, should add event hooks.
          // @method removeHooks()
          // Called when the handler is disabled, should remove the event hooks added previously.
        });
        Handler.addTo = function(map, name) {
          map.addHandler(name, this);
          return this;
        };
        var Mixin = { Events };
        var START = Browser.touch ? "touchstart mousedown" : "mousedown";
        var Draggable = Evented.extend({
          options: {
            // @section
            // @aka Draggable options
            // @option clickTolerance: Number = 3
            // The max number of pixels a user can shift the mouse pointer during a click
            // for it to be considered a valid click (as opposed to a mouse drag).
            clickTolerance: 3
          },
          // @constructor L.Draggable(el: HTMLElement, dragHandle?: HTMLElement, preventOutline?: Boolean, options?: Draggable options)
          // Creates a `Draggable` object for moving `el` when you start dragging the `dragHandle` element (equals `el` itself by default).
          initialize: function(element, dragStartTarget, preventOutline2, options) {
            setOptions(this, options);
            this._element = element;
            this._dragStartTarget = dragStartTarget || element;
            this._preventOutline = preventOutline2;
          },
          // @method enable()
          // Enables the dragging ability
          enable: function() {
            if (this._enabled) {
              return;
            }
            on(this._dragStartTarget, START, this._onDown, this);
            this._enabled = true;
          },
          // @method disable()
          // Disables the dragging ability
          disable: function() {
            if (!this._enabled) {
              return;
            }
            if (Draggable._dragging === this) {
              this.finishDrag(true);
            }
            off(this._dragStartTarget, START, this._onDown, this);
            this._enabled = false;
            this._moved = false;
          },
          _onDown: function(e3) {
            if (!this._enabled) {
              return;
            }
            this._moved = false;
            if (hasClass(this._element, "leaflet-zoom-anim")) {
              return;
            }
            if (e3.touches && e3.touches.length !== 1) {
              if (Draggable._dragging === this) {
                this.finishDrag();
              }
              return;
            }
            if (Draggable._dragging || e3.shiftKey || e3.which !== 1 && e3.button !== 1 && !e3.touches) {
              return;
            }
            Draggable._dragging = this;
            if (this._preventOutline) {
              preventOutline(this._element);
            }
            disableImageDrag();
            disableTextSelection();
            if (this._moving) {
              return;
            }
            this.fire("down");
            var first = e3.touches ? e3.touches[0] : e3, sizedParent = getSizedParentNode(this._element);
            this._startPoint = new Point(first.clientX, first.clientY);
            this._startPos = getPosition(this._element);
            this._parentScale = getScale(sizedParent);
            var mouseevent = e3.type === "mousedown";
            on(document, mouseevent ? "mousemove" : "touchmove", this._onMove, this);
            on(document, mouseevent ? "mouseup" : "touchend touchcancel", this._onUp, this);
          },
          _onMove: function(e3) {
            if (!this._enabled) {
              return;
            }
            if (e3.touches && e3.touches.length > 1) {
              this._moved = true;
              return;
            }
            var first = e3.touches && e3.touches.length === 1 ? e3.touches[0] : e3, offset = new Point(first.clientX, first.clientY)._subtract(this._startPoint);
            if (!offset.x && !offset.y) {
              return;
            }
            if (Math.abs(offset.x) + Math.abs(offset.y) < this.options.clickTolerance) {
              return;
            }
            offset.x /= this._parentScale.x;
            offset.y /= this._parentScale.y;
            preventDefault(e3);
            if (!this._moved) {
              this.fire("dragstart");
              this._moved = true;
              addClass(document.body, "leaflet-dragging");
              this._lastTarget = e3.target || e3.srcElement;
              if (window.SVGElementInstance && this._lastTarget instanceof window.SVGElementInstance) {
                this._lastTarget = this._lastTarget.correspondingUseElement;
              }
              addClass(this._lastTarget, "leaflet-drag-target");
            }
            this._newPos = this._startPos.add(offset);
            this._moving = true;
            this._lastEvent = e3;
            this._updatePosition();
          },
          _updatePosition: function() {
            var e3 = { originalEvent: this._lastEvent };
            this.fire("predrag", e3);
            setPosition(this._element, this._newPos);
            this.fire("drag", e3);
          },
          _onUp: function() {
            if (!this._enabled) {
              return;
            }
            this.finishDrag();
          },
          finishDrag: function(noInertia) {
            removeClass(document.body, "leaflet-dragging");
            if (this._lastTarget) {
              removeClass(this._lastTarget, "leaflet-drag-target");
              this._lastTarget = null;
            }
            off(document, "mousemove touchmove", this._onMove, this);
            off(document, "mouseup touchend touchcancel", this._onUp, this);
            enableImageDrag();
            enableTextSelection();
            var fireDragend = this._moved && this._moving;
            this._moving = false;
            Draggable._dragging = false;
            if (fireDragend) {
              this.fire("dragend", {
                noInertia,
                distance: this._newPos.distanceTo(this._startPos)
              });
            }
          }
        });
        function clipPolygon(points, bounds, round) {
          var clippedPoints, edges = [1, 4, 2, 8], i4, j3, k3, a3, b2, len, edge2, p3;
          for (i4 = 0, len = points.length; i4 < len; i4++) {
            points[i4]._code = _getBitCode(points[i4], bounds);
          }
          for (k3 = 0; k3 < 4; k3++) {
            edge2 = edges[k3];
            clippedPoints = [];
            for (i4 = 0, len = points.length, j3 = len - 1; i4 < len; j3 = i4++) {
              a3 = points[i4];
              b2 = points[j3];
              if (!(a3._code & edge2)) {
                if (b2._code & edge2) {
                  p3 = _getEdgeIntersection(b2, a3, edge2, bounds, round);
                  p3._code = _getBitCode(p3, bounds);
                  clippedPoints.push(p3);
                }
                clippedPoints.push(a3);
              } else if (!(b2._code & edge2)) {
                p3 = _getEdgeIntersection(b2, a3, edge2, bounds, round);
                p3._code = _getBitCode(p3, bounds);
                clippedPoints.push(p3);
              }
            }
            points = clippedPoints;
          }
          return points;
        }
        function polygonCenter(latlngs, crs) {
          var i4, j3, p1, p22, f4, area, x2, y3, center;
          if (!latlngs || latlngs.length === 0) {
            throw new Error("latlngs not passed");
          }
          if (!isFlat(latlngs)) {
            console.warn("latlngs are not flat! Only the first ring will be used");
            latlngs = latlngs[0];
          }
          var centroidLatLng = toLatLng([0, 0]);
          var bounds = toLatLngBounds(latlngs);
          var areaBounds = bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest());
          if (areaBounds < 1700) {
            centroidLatLng = centroid(latlngs);
          }
          var len = latlngs.length;
          var points = [];
          for (i4 = 0; i4 < len; i4++) {
            var latlng = toLatLng(latlngs[i4]);
            points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
          }
          area = x2 = y3 = 0;
          for (i4 = 0, j3 = len - 1; i4 < len; j3 = i4++) {
            p1 = points[i4];
            p22 = points[j3];
            f4 = p1.y * p22.x - p22.y * p1.x;
            x2 += (p1.x + p22.x) * f4;
            y3 += (p1.y + p22.y) * f4;
            area += f4 * 3;
          }
          if (area === 0) {
            center = points[0];
          } else {
            center = [x2 / area, y3 / area];
          }
          var latlngCenter = crs.unproject(toPoint(center));
          return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
        }
        function centroid(coords) {
          var latSum = 0;
          var lngSum = 0;
          var len = 0;
          for (var i4 = 0; i4 < coords.length; i4++) {
            var latlng = toLatLng(coords[i4]);
            latSum += latlng.lat;
            lngSum += latlng.lng;
            len++;
          }
          return toLatLng([latSum / len, lngSum / len]);
        }
        var PolyUtil = {
          __proto__: null,
          clipPolygon,
          polygonCenter,
          centroid
        };
        function simplify(points, tolerance) {
          if (!tolerance || !points.length) {
            return points.slice();
          }
          var sqTolerance = tolerance * tolerance;
          points = _reducePoints(points, sqTolerance);
          points = _simplifyDP(points, sqTolerance);
          return points;
        }
        function pointToSegmentDistance(p3, p1, p22) {
          return Math.sqrt(_sqClosestPointOnSegment(p3, p1, p22, true));
        }
        function closestPointOnSegment(p3, p1, p22) {
          return _sqClosestPointOnSegment(p3, p1, p22);
        }
        function _simplifyDP(points, sqTolerance) {
          var len = points.length, ArrayConstructor = typeof Uint8Array !== "undefined" ? Uint8Array : Array, markers = new ArrayConstructor(len);
          markers[0] = markers[len - 1] = 1;
          _simplifyDPStep(points, markers, sqTolerance, 0, len - 1);
          var i4, newPoints = [];
          for (i4 = 0; i4 < len; i4++) {
            if (markers[i4]) {
              newPoints.push(points[i4]);
            }
          }
          return newPoints;
        }
        function _simplifyDPStep(points, markers, sqTolerance, first, last) {
          var maxSqDist = 0, index2, i4, sqDist;
          for (i4 = first + 1; i4 <= last - 1; i4++) {
            sqDist = _sqClosestPointOnSegment(points[i4], points[first], points[last], true);
            if (sqDist > maxSqDist) {
              index2 = i4;
              maxSqDist = sqDist;
            }
          }
          if (maxSqDist > sqTolerance) {
            markers[index2] = 1;
            _simplifyDPStep(points, markers, sqTolerance, first, index2);
            _simplifyDPStep(points, markers, sqTolerance, index2, last);
          }
        }
        function _reducePoints(points, sqTolerance) {
          var reducedPoints = [points[0]];
          for (var i4 = 1, prev = 0, len = points.length; i4 < len; i4++) {
            if (_sqDist(points[i4], points[prev]) > sqTolerance) {
              reducedPoints.push(points[i4]);
              prev = i4;
            }
          }
          if (prev < len - 1) {
            reducedPoints.push(points[len - 1]);
          }
          return reducedPoints;
        }
        var _lastCode;
        function clipSegment(a3, b2, bounds, useLastCode, round) {
          var codeA = useLastCode ? _lastCode : _getBitCode(a3, bounds), codeB = _getBitCode(b2, bounds), codeOut, p3, newCode;
          _lastCode = codeB;
          while (true) {
            if (!(codeA | codeB)) {
              return [a3, b2];
            }
            if (codeA & codeB) {
              return false;
            }
            codeOut = codeA || codeB;
            p3 = _getEdgeIntersection(a3, b2, codeOut, bounds, round);
            newCode = _getBitCode(p3, bounds);
            if (codeOut === codeA) {
              a3 = p3;
              codeA = newCode;
            } else {
              b2 = p3;
              codeB = newCode;
            }
          }
        }
        function _getEdgeIntersection(a3, b2, code, bounds, round) {
          var dx = b2.x - a3.x, dy = b2.y - a3.y, min = bounds.min, max = bounds.max, x2, y3;
          if (code & 8) {
            x2 = a3.x + dx * (max.y - a3.y) / dy;
            y3 = max.y;
          } else if (code & 4) {
            x2 = a3.x + dx * (min.y - a3.y) / dy;
            y3 = min.y;
          } else if (code & 2) {
            x2 = max.x;
            y3 = a3.y + dy * (max.x - a3.x) / dx;
          } else if (code & 1) {
            x2 = min.x;
            y3 = a3.y + dy * (min.x - a3.x) / dx;
          }
          return new Point(x2, y3, round);
        }
        function _getBitCode(p3, bounds) {
          var code = 0;
          if (p3.x < bounds.min.x) {
            code |= 1;
          } else if (p3.x > bounds.max.x) {
            code |= 2;
          }
          if (p3.y < bounds.min.y) {
            code |= 4;
          } else if (p3.y > bounds.max.y) {
            code |= 8;
          }
          return code;
        }
        function _sqDist(p1, p22) {
          var dx = p22.x - p1.x, dy = p22.y - p1.y;
          return dx * dx + dy * dy;
        }
        function _sqClosestPointOnSegment(p3, p1, p22, sqDist) {
          var x2 = p1.x, y3 = p1.y, dx = p22.x - x2, dy = p22.y - y3, dot = dx * dx + dy * dy, t3;
          if (dot > 0) {
            t3 = ((p3.x - x2) * dx + (p3.y - y3) * dy) / dot;
            if (t3 > 1) {
              x2 = p22.x;
              y3 = p22.y;
            } else if (t3 > 0) {
              x2 += dx * t3;
              y3 += dy * t3;
            }
          }
          dx = p3.x - x2;
          dy = p3.y - y3;
          return sqDist ? dx * dx + dy * dy : new Point(x2, y3);
        }
        function isFlat(latlngs) {
          return !isArray(latlngs[0]) || typeof latlngs[0][0] !== "object" && typeof latlngs[0][0] !== "undefined";
        }
        function _flat(latlngs) {
          console.warn("Deprecated use of _flat, please use L.LineUtil.isFlat instead.");
          return isFlat(latlngs);
        }
        function polylineCenter(latlngs, crs) {
          var i4, halfDist, segDist, dist, p1, p22, ratio, center;
          if (!latlngs || latlngs.length === 0) {
            throw new Error("latlngs not passed");
          }
          if (!isFlat(latlngs)) {
            console.warn("latlngs are not flat! Only the first ring will be used");
            latlngs = latlngs[0];
          }
          var centroidLatLng = toLatLng([0, 0]);
          var bounds = toLatLngBounds(latlngs);
          var areaBounds = bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest());
          if (areaBounds < 1700) {
            centroidLatLng = centroid(latlngs);
          }
          var len = latlngs.length;
          var points = [];
          for (i4 = 0; i4 < len; i4++) {
            var latlng = toLatLng(latlngs[i4]);
            points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
          }
          for (i4 = 0, halfDist = 0; i4 < len - 1; i4++) {
            halfDist += points[i4].distanceTo(points[i4 + 1]) / 2;
          }
          if (halfDist === 0) {
            center = points[0];
          } else {
            for (i4 = 0, dist = 0; i4 < len - 1; i4++) {
              p1 = points[i4];
              p22 = points[i4 + 1];
              segDist = p1.distanceTo(p22);
              dist += segDist;
              if (dist > halfDist) {
                ratio = (dist - halfDist) / segDist;
                center = [
                  p22.x - ratio * (p22.x - p1.x),
                  p22.y - ratio * (p22.y - p1.y)
                ];
                break;
              }
            }
          }
          var latlngCenter = crs.unproject(toPoint(center));
          return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
        }
        var LineUtil = {
          __proto__: null,
          simplify,
          pointToSegmentDistance,
          closestPointOnSegment,
          clipSegment,
          _getEdgeIntersection,
          _getBitCode,
          _sqClosestPointOnSegment,
          isFlat,
          _flat,
          polylineCenter
        };
        var LonLat = {
          project: function(latlng) {
            return new Point(latlng.lng, latlng.lat);
          },
          unproject: function(point) {
            return new LatLng(point.y, point.x);
          },
          bounds: new Bounds([-180, -90], [180, 90])
        };
        var Mercator = {
          R: 6378137,
          R_MINOR: 6356752314245179e-9,
          bounds: new Bounds([-2003750834279e-5, -1549657073972e-5], [2003750834279e-5, 1876465623138e-5]),
          project: function(latlng) {
            var d3 = Math.PI / 180, r3 = this.R, y3 = latlng.lat * d3, tmp = this.R_MINOR / r3, e3 = Math.sqrt(1 - tmp * tmp), con = e3 * Math.sin(y3);
            var ts = Math.tan(Math.PI / 4 - y3 / 2) / Math.pow((1 - con) / (1 + con), e3 / 2);
            y3 = -r3 * Math.log(Math.max(ts, 1e-10));
            return new Point(latlng.lng * d3 * r3, y3);
          },
          unproject: function(point) {
            var d3 = 180 / Math.PI, r3 = this.R, tmp = this.R_MINOR / r3, e3 = Math.sqrt(1 - tmp * tmp), ts = Math.exp(-point.y / r3), phi = Math.PI / 2 - 2 * Math.atan(ts);
            for (var i4 = 0, dphi = 0.1, con; i4 < 15 && Math.abs(dphi) > 1e-7; i4++) {
              con = e3 * Math.sin(phi);
              con = Math.pow((1 - con) / (1 + con), e3 / 2);
              dphi = Math.PI / 2 - 2 * Math.atan(ts * con) - phi;
              phi += dphi;
            }
            return new LatLng(phi * d3, point.x * d3 / r3);
          }
        };
        var index = {
          __proto__: null,
          LonLat,
          Mercator,
          SphericalMercator
        };
        var EPSG3395 = extend({}, Earth, {
          code: "EPSG:3395",
          projection: Mercator,
          transformation: function() {
            var scale2 = 0.5 / (Math.PI * Mercator.R);
            return toTransformation(scale2, 0.5, -scale2, 0.5);
          }()
        });
        var EPSG4326 = extend({}, Earth, {
          code: "EPSG:4326",
          projection: LonLat,
          transformation: toTransformation(1 / 180, 1, -1 / 180, 0.5)
        });
        var Simple = extend({}, CRS, {
          projection: LonLat,
          transformation: toTransformation(1, 0, -1, 0),
          scale: function(zoom2) {
            return Math.pow(2, zoom2);
          },
          zoom: function(scale2) {
            return Math.log(scale2) / Math.LN2;
          },
          distance: function(latlng1, latlng2) {
            var dx = latlng2.lng - latlng1.lng, dy = latlng2.lat - latlng1.lat;
            return Math.sqrt(dx * dx + dy * dy);
          },
          infinite: true
        });
        CRS.Earth = Earth;
        CRS.EPSG3395 = EPSG3395;
        CRS.EPSG3857 = EPSG3857;
        CRS.EPSG900913 = EPSG900913;
        CRS.EPSG4326 = EPSG4326;
        CRS.Simple = Simple;
        var Layer = Evented.extend({
          // Classes extending `L.Layer` will inherit the following options:
          options: {
            // @option pane: String = 'overlayPane'
            // By default the layer will be added to the map's [overlay pane](#map-overlaypane). Overriding this option will cause the layer to be placed on another pane by default.
            pane: "overlayPane",
            // @option attribution: String = null
            // String to be shown in the attribution control, e.g. "© OpenStreetMap contributors". It describes the layer data and is often a legal obligation towards copyright holders and tile providers.
            attribution: null,
            bubblingMouseEvents: true
          },
          /* @section
           * Classes extending `L.Layer` will inherit the following methods:
           *
           * @method addTo(map: Map|LayerGroup): this
           * Adds the layer to the given map or layer group.
           */
          addTo: function(map) {
            map.addLayer(this);
            return this;
          },
          // @method remove: this
          // Removes the layer from the map it is currently active on.
          remove: function() {
            return this.removeFrom(this._map || this._mapToAdd);
          },
          // @method removeFrom(map: Map): this
          // Removes the layer from the given map
          //
          // @alternative
          // @method removeFrom(group: LayerGroup): this
          // Removes the layer from the given `LayerGroup`
          removeFrom: function(obj) {
            if (obj) {
              obj.removeLayer(this);
            }
            return this;
          },
          // @method getPane(name? : String): HTMLElement
          // Returns the `HTMLElement` representing the named pane on the map. If `name` is omitted, returns the pane for this layer.
          getPane: function(name) {
            return this._map.getPane(name ? this.options[name] || name : this.options.pane);
          },
          addInteractiveTarget: function(targetEl) {
            this._map._targets[stamp(targetEl)] = this;
            return this;
          },
          removeInteractiveTarget: function(targetEl) {
            delete this._map._targets[stamp(targetEl)];
            return this;
          },
          // @method getAttribution: String
          // Used by the `attribution control`, returns the [attribution option](#gridlayer-attribution).
          getAttribution: function() {
            return this.options.attribution;
          },
          _layerAdd: function(e3) {
            var map = e3.target;
            if (!map.hasLayer(this)) {
              return;
            }
            this._map = map;
            this._zoomAnimated = map._zoomAnimated;
            if (this.getEvents) {
              var events = this.getEvents();
              map.on(events, this);
              this.once("remove", function() {
                map.off(events, this);
              }, this);
            }
            this.onAdd(map);
            this.fire("add");
            map.fire("layeradd", { layer: this });
          }
        });
        Map2.include({
          // @method addLayer(layer: Layer): this
          // Adds the given layer to the map
          addLayer: function(layer) {
            if (!layer._layerAdd) {
              throw new Error("The provided object is not a Layer.");
            }
            var id = stamp(layer);
            if (this._layers[id]) {
              return this;
            }
            this._layers[id] = layer;
            layer._mapToAdd = this;
            if (layer.beforeAdd) {
              layer.beforeAdd(this);
            }
            this.whenReady(layer._layerAdd, layer);
            return this;
          },
          // @method removeLayer(layer: Layer): this
          // Removes the given layer from the map.
          removeLayer: function(layer) {
            var id = stamp(layer);
            if (!this._layers[id]) {
              return this;
            }
            if (this._loaded) {
              layer.onRemove(this);
            }
            delete this._layers[id];
            if (this._loaded) {
              this.fire("layerremove", { layer });
              layer.fire("remove");
            }
            layer._map = layer._mapToAdd = null;
            return this;
          },
          // @method hasLayer(layer: Layer): Boolean
          // Returns `true` if the given layer is currently added to the map
          hasLayer: function(layer) {
            return stamp(layer) in this._layers;
          },
          /* @method eachLayer(fn: Function, context?: Object): this
           * Iterates over the layers of the map, optionally specifying context of the iterator function.
           * ```
           * map.eachLayer(function(layer){
           *     layer.bindPopup('Hello');
           * });
           * ```
           */
          eachLayer: function(method, context) {
            for (var i4 in this._layers) {
              method.call(context, this._layers[i4]);
            }
            return this;
          },
          _addLayers: function(layers2) {
            layers2 = layers2 ? isArray(layers2) ? layers2 : [layers2] : [];
            for (var i4 = 0, len = layers2.length; i4 < len; i4++) {
              this.addLayer(layers2[i4]);
            }
          },
          _addZoomLimit: function(layer) {
            if (!isNaN(layer.options.maxZoom) || !isNaN(layer.options.minZoom)) {
              this._zoomBoundLayers[stamp(layer)] = layer;
              this._updateZoomLevels();
            }
          },
          _removeZoomLimit: function(layer) {
            var id = stamp(layer);
            if (this._zoomBoundLayers[id]) {
              delete this._zoomBoundLayers[id];
              this._updateZoomLevels();
            }
          },
          _updateZoomLevels: function() {
            var minZoom = Infinity, maxZoom = -Infinity, oldZoomSpan = this._getZoomSpan();
            for (var i4 in this._zoomBoundLayers) {
              var options = this._zoomBoundLayers[i4].options;
              minZoom = options.minZoom === void 0 ? minZoom : Math.min(minZoom, options.minZoom);
              maxZoom = options.maxZoom === void 0 ? maxZoom : Math.max(maxZoom, options.maxZoom);
            }
            this._layersMaxZoom = maxZoom === -Infinity ? void 0 : maxZoom;
            this._layersMinZoom = minZoom === Infinity ? void 0 : minZoom;
            if (oldZoomSpan !== this._getZoomSpan()) {
              this.fire("zoomlevelschange");
            }
            if (this.options.maxZoom === void 0 && this._layersMaxZoom && this.getZoom() > this._layersMaxZoom) {
              this.setZoom(this._layersMaxZoom);
            }
            if (this.options.minZoom === void 0 && this._layersMinZoom && this.getZoom() < this._layersMinZoom) {
              this.setZoom(this._layersMinZoom);
            }
          }
        });
        var LayerGroup = Layer.extend({
          initialize: function(layers2, options) {
            setOptions(this, options);
            this._layers = {};
            var i4, len;
            if (layers2) {
              for (i4 = 0, len = layers2.length; i4 < len; i4++) {
                this.addLayer(layers2[i4]);
              }
            }
          },
          // @method addLayer(layer: Layer): this
          // Adds the given layer to the group.
          addLayer: function(layer) {
            var id = this.getLayerId(layer);
            this._layers[id] = layer;
            if (this._map) {
              this._map.addLayer(layer);
            }
            return this;
          },
          // @method removeLayer(layer: Layer): this
          // Removes the given layer from the group.
          // @alternative
          // @method removeLayer(id: Number): this
          // Removes the layer with the given internal ID from the group.
          removeLayer: function(layer) {
            var id = layer in this._layers ? layer : this.getLayerId(layer);
            if (this._map && this._layers[id]) {
              this._map.removeLayer(this._layers[id]);
            }
            delete this._layers[id];
            return this;
          },
          // @method hasLayer(layer: Layer): Boolean
          // Returns `true` if the given layer is currently added to the group.
          // @alternative
          // @method hasLayer(id: Number): Boolean
          // Returns `true` if the given internal ID is currently added to the group.
          hasLayer: function(layer) {
            var layerId = typeof layer === "number" ? layer : this.getLayerId(layer);
            return layerId in this._layers;
          },
          // @method clearLayers(): this
          // Removes all the layers from the group.
          clearLayers: function() {
            return this.eachLayer(this.removeLayer, this);
          },
          // @method invoke(methodName: String, …): this
          // Calls `methodName` on every layer contained in this group, passing any
          // additional parameters. Has no effect if the layers contained do not
          // implement `methodName`.
          invoke: function(methodName) {
            var args = Array.prototype.slice.call(arguments, 1), i4, layer;
            for (i4 in this._layers) {
              layer = this._layers[i4];
              if (layer[methodName]) {
                layer[methodName].apply(layer, args);
              }
            }
            return this;
          },
          onAdd: function(map) {
            this.eachLayer(map.addLayer, map);
          },
          onRemove: function(map) {
            this.eachLayer(map.removeLayer, map);
          },
          // @method eachLayer(fn: Function, context?: Object): this
          // Iterates over the layers of the group, optionally specifying context of the iterator function.
          // ```js
          // group.eachLayer(function (layer) {
          // 	layer.bindPopup('Hello');
          // });
          // ```
          eachLayer: function(method, context) {
            for (var i4 in this._layers) {
              method.call(context, this._layers[i4]);
            }
            return this;
          },
          // @method getLayer(id: Number): Layer
          // Returns the layer with the given internal ID.
          getLayer: function(id) {
            return this._layers[id];
          },
          // @method getLayers(): Layer[]
          // Returns an array of all the layers added to the group.
          getLayers: function() {
            var layers2 = [];
            this.eachLayer(layers2.push, layers2);
            return layers2;
          },
          // @method setZIndex(zIndex: Number): this
          // Calls `setZIndex` on every layer contained in this group, passing the z-index.
          setZIndex: function(zIndex) {
            return this.invoke("setZIndex", zIndex);
          },
          // @method getLayerId(layer: Layer): Number
          // Returns the internal ID for a layer
          getLayerId: function(layer) {
            return stamp(layer);
          }
        });
        var layerGroup = function(layers2, options) {
          return new LayerGroup(layers2, options);
        };
        var FeatureGroup = LayerGroup.extend({
          addLayer: function(layer) {
            if (this.hasLayer(layer)) {
              return this;
            }
            layer.addEventParent(this);
            LayerGroup.prototype.addLayer.call(this, layer);
            return this.fire("layeradd", { layer });
          },
          removeLayer: function(layer) {
            if (!this.hasLayer(layer)) {
              return this;
            }
            if (layer in this._layers) {
              layer = this._layers[layer];
            }
            layer.removeEventParent(this);
            LayerGroup.prototype.removeLayer.call(this, layer);
            return this.fire("layerremove", { layer });
          },
          // @method setStyle(style: Path options): this
          // Sets the given path options to each layer of the group that has a `setStyle` method.
          setStyle: function(style2) {
            return this.invoke("setStyle", style2);
          },
          // @method bringToFront(): this
          // Brings the layer group to the top of all other layers
          bringToFront: function() {
            return this.invoke("bringToFront");
          },
          // @method bringToBack(): this
          // Brings the layer group to the back of all other layers
          bringToBack: function() {
            return this.invoke("bringToBack");
          },
          // @method getBounds(): LatLngBounds
          // Returns the LatLngBounds of the Feature Group (created from bounds and coordinates of its children).
          getBounds: function() {
            var bounds = new LatLngBounds();
            for (var id in this._layers) {
              var layer = this._layers[id];
              bounds.extend(layer.getBounds ? layer.getBounds() : layer.getLatLng());
            }
            return bounds;
          }
        });
        var featureGroup = function(layers2, options) {
          return new FeatureGroup(layers2, options);
        };
        var Icon = Class.extend({
          /* @section
           * @aka Icon options
           *
           * @option iconUrl: String = null
           * **(required)** The URL to the icon image (absolute or relative to your script path).
           *
           * @option iconRetinaUrl: String = null
           * The URL to a retina sized version of the icon image (absolute or relative to your
           * script path). Used for Retina screen devices.
           *
           * @option iconSize: Point = null
           * Size of the icon image in pixels.
           *
           * @option iconAnchor: Point = null
           * The coordinates of the "tip" of the icon (relative to its top left corner). The icon
           * will be aligned so that this point is at the marker's geographical location. Centered
           * by default if size is specified, also can be set in CSS with negative margins.
           *
           * @option popupAnchor: Point = [0, 0]
           * The coordinates of the point from which popups will "open", relative to the icon anchor.
           *
           * @option tooltipAnchor: Point = [0, 0]
           * The coordinates of the point from which tooltips will "open", relative to the icon anchor.
           *
           * @option shadowUrl: String = null
           * The URL to the icon shadow image. If not specified, no shadow image will be created.
           *
           * @option shadowRetinaUrl: String = null
           *
           * @option shadowSize: Point = null
           * Size of the shadow image in pixels.
           *
           * @option shadowAnchor: Point = null
           * The coordinates of the "tip" of the shadow (relative to its top left corner) (the same
           * as iconAnchor if not specified).
           *
           * @option className: String = ''
           * A custom class name to assign to both icon and shadow images. Empty by default.
           */
          options: {
            popupAnchor: [0, 0],
            tooltipAnchor: [0, 0],
            // @option crossOrigin: Boolean|String = false
            // Whether the crossOrigin attribute will be added to the tiles.
            // If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
            // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
            crossOrigin: false
          },
          initialize: function(options) {
            setOptions(this, options);
          },
          // @method createIcon(oldIcon?: HTMLElement): HTMLElement
          // Called internally when the icon has to be shown, returns a `<img>` HTML element
          // styled according to the options.
          createIcon: function(oldIcon) {
            return this._createIcon("icon", oldIcon);
          },
          // @method createShadow(oldIcon?: HTMLElement): HTMLElement
          // As `createIcon`, but for the shadow beneath it.
          createShadow: function(oldIcon) {
            return this._createIcon("shadow", oldIcon);
          },
          _createIcon: function(name, oldIcon) {
            var src = this._getIconUrl(name);
            if (!src) {
              if (name === "icon") {
                throw new Error("iconUrl not set in Icon options (see the docs).");
              }
              return null;
            }
            var img = this._createImg(src, oldIcon && oldIcon.tagName === "IMG" ? oldIcon : null);
            this._setIconStyles(img, name);
            if (this.options.crossOrigin || this.options.crossOrigin === "") {
              img.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
            }
            return img;
          },
          _setIconStyles: function(img, name) {
            var options = this.options;
            var sizeOption = options[name + "Size"];
            if (typeof sizeOption === "number") {
              sizeOption = [sizeOption, sizeOption];
            }
            var size = toPoint(sizeOption), anchor = toPoint(name === "shadow" && options.shadowAnchor || options.iconAnchor || size && size.divideBy(2, true));
            img.className = "leaflet-marker-" + name + " " + (options.className || "");
            if (anchor) {
              img.style.marginLeft = -anchor.x + "px";
              img.style.marginTop = -anchor.y + "px";
            }
            if (size) {
              img.style.width = size.x + "px";
              img.style.height = size.y + "px";
            }
          },
          _createImg: function(src, el) {
            el = el || document.createElement("img");
            el.src = src;
            return el;
          },
          _getIconUrl: function(name) {
            return Browser.retina && this.options[name + "RetinaUrl"] || this.options[name + "Url"];
          }
        });
        function icon(options) {
          return new Icon(options);
        }
        var IconDefault = Icon.extend({
          options: {
            iconUrl: "marker-icon.png",
            iconRetinaUrl: "marker-icon-2x.png",
            shadowUrl: "marker-shadow.png",
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            tooltipAnchor: [16, -28],
            shadowSize: [41, 41]
          },
          _getIconUrl: function(name) {
            if (typeof IconDefault.imagePath !== "string") {
              IconDefault.imagePath = this._detectIconPath();
            }
            return (this.options.imagePath || IconDefault.imagePath) + Icon.prototype._getIconUrl.call(this, name);
          },
          _stripUrl: function(path) {
            var strip = function(str, re, idx) {
              var match = re.exec(str);
              return match && match[idx];
            };
            path = strip(path, /^url\((['"])?(.+)\1\)$/, 2);
            return path && strip(path, /^(.*)marker-icon\.png$/, 1);
          },
          _detectIconPath: function() {
            var el = create$1("div", "leaflet-default-icon-path", document.body);
            var path = getStyle(el, "background-image") || getStyle(el, "backgroundImage");
            document.body.removeChild(el);
            path = this._stripUrl(path);
            if (path) {
              return path;
            }
            var link = document.querySelector('link[href$="leaflet.css"]');
            if (!link) {
              return "";
            }
            return link.href.substring(0, link.href.length - "leaflet.css".length - 1);
          }
        });
        var MarkerDrag = Handler.extend({
          initialize: function(marker2) {
            this._marker = marker2;
          },
          addHooks: function() {
            var icon2 = this._marker._icon;
            if (!this._draggable) {
              this._draggable = new Draggable(icon2, icon2, true);
            }
            this._draggable.on({
              dragstart: this._onDragStart,
              predrag: this._onPreDrag,
              drag: this._onDrag,
              dragend: this._onDragEnd
            }, this).enable();
            addClass(icon2, "leaflet-marker-draggable");
          },
          removeHooks: function() {
            this._draggable.off({
              dragstart: this._onDragStart,
              predrag: this._onPreDrag,
              drag: this._onDrag,
              dragend: this._onDragEnd
            }, this).disable();
            if (this._marker._icon) {
              removeClass(this._marker._icon, "leaflet-marker-draggable");
            }
          },
          moved: function() {
            return this._draggable && this._draggable._moved;
          },
          _adjustPan: function(e3) {
            var marker2 = this._marker, map = marker2._map, speed = this._marker.options.autoPanSpeed, padding = this._marker.options.autoPanPadding, iconPos = getPosition(marker2._icon), bounds = map.getPixelBounds(), origin = map.getPixelOrigin();
            var panBounds = toBounds(
              bounds.min._subtract(origin).add(padding),
              bounds.max._subtract(origin).subtract(padding)
            );
            if (!panBounds.contains(iconPos)) {
              var movement = toPoint(
                (Math.max(panBounds.max.x, iconPos.x) - panBounds.max.x) / (bounds.max.x - panBounds.max.x) - (Math.min(panBounds.min.x, iconPos.x) - panBounds.min.x) / (bounds.min.x - panBounds.min.x),
                (Math.max(panBounds.max.y, iconPos.y) - panBounds.max.y) / (bounds.max.y - panBounds.max.y) - (Math.min(panBounds.min.y, iconPos.y) - panBounds.min.y) / (bounds.min.y - panBounds.min.y)
              ).multiplyBy(speed);
              map.panBy(movement, { animate: false });
              this._draggable._newPos._add(movement);
              this._draggable._startPos._add(movement);
              setPosition(marker2._icon, this._draggable._newPos);
              this._onDrag(e3);
              this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e3));
            }
          },
          _onDragStart: function() {
            this._oldLatLng = this._marker.getLatLng();
            this._marker.closePopup && this._marker.closePopup();
            this._marker.fire("movestart").fire("dragstart");
          },
          _onPreDrag: function(e3) {
            if (this._marker.options.autoPan) {
              cancelAnimFrame(this._panRequest);
              this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e3));
            }
          },
          _onDrag: function(e3) {
            var marker2 = this._marker, shadow = marker2._shadow, iconPos = getPosition(marker2._icon), latlng = marker2._map.layerPointToLatLng(iconPos);
            if (shadow) {
              setPosition(shadow, iconPos);
            }
            marker2._latlng = latlng;
            e3.latlng = latlng;
            e3.oldLatLng = this._oldLatLng;
            marker2.fire("move", e3).fire("drag", e3);
          },
          _onDragEnd: function(e3) {
            cancelAnimFrame(this._panRequest);
            delete this._oldLatLng;
            this._marker.fire("moveend").fire("dragend", e3);
          }
        });
        var Marker = Layer.extend({
          // @section
          // @aka Marker options
          options: {
            // @option icon: Icon = *
            // Icon instance to use for rendering the marker.
            // See [Icon documentation](#L.Icon) for details on how to customize the marker icon.
            // If not specified, a common instance of `L.Icon.Default` is used.
            icon: new IconDefault(),
            // Option inherited from "Interactive layer" abstract class
            interactive: true,
            // @option keyboard: Boolean = true
            // Whether the marker can be tabbed to with a keyboard and clicked by pressing enter.
            keyboard: true,
            // @option title: String = ''
            // Text for the browser tooltip that appear on marker hover (no tooltip by default).
            // [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
            title: "",
            // @option alt: String = 'Marker'
            // Text for the `alt` attribute of the icon image.
            // [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
            alt: "Marker",
            // @option zIndexOffset: Number = 0
            // By default, marker images zIndex is set automatically based on its latitude. Use this option if you want to put the marker on top of all others (or below), specifying a high value like `1000` (or high negative value, respectively).
            zIndexOffset: 0,
            // @option opacity: Number = 1.0
            // The opacity of the marker.
            opacity: 1,
            // @option riseOnHover: Boolean = false
            // If `true`, the marker will get on top of others when you hover the mouse over it.
            riseOnHover: false,
            // @option riseOffset: Number = 250
            // The z-index offset used for the `riseOnHover` feature.
            riseOffset: 250,
            // @option pane: String = 'markerPane'
            // `Map pane` where the markers icon will be added.
            pane: "markerPane",
            // @option shadowPane: String = 'shadowPane'
            // `Map pane` where the markers shadow will be added.
            shadowPane: "shadowPane",
            // @option bubblingMouseEvents: Boolean = false
            // When `true`, a mouse event on this marker will trigger the same event on the map
            // (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
            bubblingMouseEvents: false,
            // @option autoPanOnFocus: Boolean = true
            // When `true`, the map will pan whenever the marker is focused (via
            // e.g. pressing `tab` on the keyboard) to ensure the marker is
            // visible within the map's bounds
            autoPanOnFocus: true,
            // @section Draggable marker options
            // @option draggable: Boolean = false
            // Whether the marker is draggable with mouse/touch or not.
            draggable: false,
            // @option autoPan: Boolean = false
            // Whether to pan the map when dragging this marker near its edge or not.
            autoPan: false,
            // @option autoPanPadding: Point = Point(50, 50)
            // Distance (in pixels to the left/right and to the top/bottom) of the
            // map edge to start panning the map.
            autoPanPadding: [50, 50],
            // @option autoPanSpeed: Number = 10
            // Number of pixels the map should pan by.
            autoPanSpeed: 10
          },
          /* @section
           *
           * In addition to [shared layer methods](#Layer) like `addTo()` and `remove()` and [popup methods](#Popup) like bindPopup() you can also use the following methods:
           */
          initialize: function(latlng, options) {
            setOptions(this, options);
            this._latlng = toLatLng(latlng);
          },
          onAdd: function(map) {
            this._zoomAnimated = this._zoomAnimated && map.options.markerZoomAnimation;
            if (this._zoomAnimated) {
              map.on("zoomanim", this._animateZoom, this);
            }
            this._initIcon();
            this.update();
          },
          onRemove: function(map) {
            if (this.dragging && this.dragging.enabled()) {
              this.options.draggable = true;
              this.dragging.removeHooks();
            }
            delete this.dragging;
            if (this._zoomAnimated) {
              map.off("zoomanim", this._animateZoom, this);
            }
            this._removeIcon();
            this._removeShadow();
          },
          getEvents: function() {
            return {
              zoom: this.update,
              viewreset: this.update
            };
          },
          // @method getLatLng: LatLng
          // Returns the current geographical position of the marker.
          getLatLng: function() {
            return this._latlng;
          },
          // @method setLatLng(latlng: LatLng): this
          // Changes the marker position to the given point.
          setLatLng: function(latlng) {
            var oldLatLng = this._latlng;
            this._latlng = toLatLng(latlng);
            this.update();
            return this.fire("move", { oldLatLng, latlng: this._latlng });
          },
          // @method setZIndexOffset(offset: Number): this
          // Changes the [zIndex offset](#marker-zindexoffset) of the marker.
          setZIndexOffset: function(offset) {
            this.options.zIndexOffset = offset;
            return this.update();
          },
          // @method getIcon: Icon
          // Returns the current icon used by the marker
          getIcon: function() {
            return this.options.icon;
          },
          // @method setIcon(icon: Icon): this
          // Changes the marker icon.
          setIcon: function(icon2) {
            this.options.icon = icon2;
            if (this._map) {
              this._initIcon();
              this.update();
            }
            if (this._popup) {
              this.bindPopup(this._popup, this._popup.options);
            }
            return this;
          },
          getElement: function() {
            return this._icon;
          },
          update: function() {
            if (this._icon && this._map) {
              var pos = this._map.latLngToLayerPoint(this._latlng).round();
              this._setPos(pos);
            }
            return this;
          },
          _initIcon: function() {
            var options = this.options, classToAdd = "leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide");
            var icon2 = options.icon.createIcon(this._icon), addIcon = false;
            if (icon2 !== this._icon) {
              if (this._icon) {
                this._removeIcon();
              }
              addIcon = true;
              if (options.title) {
                icon2.title = options.title;
              }
              if (icon2.tagName === "IMG") {
                icon2.alt = options.alt || "";
              }
            }
            addClass(icon2, classToAdd);
            if (options.keyboard) {
              icon2.tabIndex = "0";
              icon2.setAttribute("role", "button");
            }
            this._icon = icon2;
            if (options.riseOnHover) {
              this.on({
                mouseover: this._bringToFront,
                mouseout: this._resetZIndex
              });
            }
            if (this.options.autoPanOnFocus) {
              on(icon2, "focus", this._panOnFocus, this);
            }
            var newShadow = options.icon.createShadow(this._shadow), addShadow = false;
            if (newShadow !== this._shadow) {
              this._removeShadow();
              addShadow = true;
            }
            if (newShadow) {
              addClass(newShadow, classToAdd);
              newShadow.alt = "";
            }
            this._shadow = newShadow;
            if (options.opacity < 1) {
              this._updateOpacity();
            }
            if (addIcon) {
              this.getPane().appendChild(this._icon);
            }
            this._initInteraction();
            if (newShadow && addShadow) {
              this.getPane(options.shadowPane).appendChild(this._shadow);
            }
          },
          _removeIcon: function() {
            if (this.options.riseOnHover) {
              this.off({
                mouseover: this._bringToFront,
                mouseout: this._resetZIndex
              });
            }
            if (this.options.autoPanOnFocus) {
              off(this._icon, "focus", this._panOnFocus, this);
            }
            remove(this._icon);
            this.removeInteractiveTarget(this._icon);
            this._icon = null;
          },
          _removeShadow: function() {
            if (this._shadow) {
              remove(this._shadow);
            }
            this._shadow = null;
          },
          _setPos: function(pos) {
            if (this._icon) {
              setPosition(this._icon, pos);
            }
            if (this._shadow) {
              setPosition(this._shadow, pos);
            }
            this._zIndex = pos.y + this.options.zIndexOffset;
            this._resetZIndex();
          },
          _updateZIndex: function(offset) {
            if (this._icon) {
              this._icon.style.zIndex = this._zIndex + offset;
            }
          },
          _animateZoom: function(opt) {
            var pos = this._map._latLngToNewLayerPoint(this._latlng, opt.zoom, opt.center).round();
            this._setPos(pos);
          },
          _initInteraction: function() {
            if (!this.options.interactive) {
              return;
            }
            addClass(this._icon, "leaflet-interactive");
            this.addInteractiveTarget(this._icon);
            if (MarkerDrag) {
              var draggable = this.options.draggable;
              if (this.dragging) {
                draggable = this.dragging.enabled();
                this.dragging.disable();
              }
              this.dragging = new MarkerDrag(this);
              if (draggable) {
                this.dragging.enable();
              }
            }
          },
          // @method setOpacity(opacity: Number): this
          // Changes the opacity of the marker.
          setOpacity: function(opacity) {
            this.options.opacity = opacity;
            if (this._map) {
              this._updateOpacity();
            }
            return this;
          },
          _updateOpacity: function() {
            var opacity = this.options.opacity;
            if (this._icon) {
              setOpacity(this._icon, opacity);
            }
            if (this._shadow) {
              setOpacity(this._shadow, opacity);
            }
          },
          _bringToFront: function() {
            this._updateZIndex(this.options.riseOffset);
          },
          _resetZIndex: function() {
            this._updateZIndex(0);
          },
          _panOnFocus: function() {
            var map = this._map;
            if (!map) {
              return;
            }
            var iconOpts = this.options.icon.options;
            var size = iconOpts.iconSize ? toPoint(iconOpts.iconSize) : toPoint(0, 0);
            var anchor = iconOpts.iconAnchor ? toPoint(iconOpts.iconAnchor) : toPoint(0, 0);
            map.panInside(this._latlng, {
              paddingTopLeft: anchor,
              paddingBottomRight: size.subtract(anchor)
            });
          },
          _getPopupAnchor: function() {
            return this.options.icon.options.popupAnchor;
          },
          _getTooltipAnchor: function() {
            return this.options.icon.options.tooltipAnchor;
          }
        });
        function marker(latlng, options) {
          return new Marker(latlng, options);
        }
        var Path = Layer.extend({
          // @section
          // @aka Path options
          options: {
            // @option stroke: Boolean = true
            // Whether to draw stroke along the path. Set it to `false` to disable borders on polygons or circles.
            stroke: true,
            // @option color: String = '#3388ff'
            // Stroke color
            color: "#3388ff",
            // @option weight: Number = 3
            // Stroke width in pixels
            weight: 3,
            // @option opacity: Number = 1.0
            // Stroke opacity
            opacity: 1,
            // @option lineCap: String= 'round'
            // A string that defines [shape to be used at the end](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linecap) of the stroke.
            lineCap: "round",
            // @option lineJoin: String = 'round'
            // A string that defines [shape to be used at the corners](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linejoin) of the stroke.
            lineJoin: "round",
            // @option dashArray: String = null
            // A string that defines the stroke [dash pattern](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dasharray). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
            dashArray: null,
            // @option dashOffset: String = null
            // A string that defines the [distance into the dash pattern to start the dash](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dashoffset). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
            dashOffset: null,
            // @option fill: Boolean = depends
            // Whether to fill the path with color. Set it to `false` to disable filling on polygons or circles.
            fill: false,
            // @option fillColor: String = *
            // Fill color. Defaults to the value of the [`color`](#path-color) option
            fillColor: null,
            // @option fillOpacity: Number = 0.2
            // Fill opacity.
            fillOpacity: 0.2,
            // @option fillRule: String = 'evenodd'
            // A string that defines [how the inside of a shape](https://developer.mozilla.org/docs/Web/SVG/Attribute/fill-rule) is determined.
            fillRule: "evenodd",
            // className: '',
            // Option inherited from "Interactive layer" abstract class
            interactive: true,
            // @option bubblingMouseEvents: Boolean = true
            // When `true`, a mouse event on this path will trigger the same event on the map
            // (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
            bubblingMouseEvents: true
          },
          beforeAdd: function(map) {
            this._renderer = map.getRenderer(this);
          },
          onAdd: function() {
            this._renderer._initPath(this);
            this._reset();
            this._renderer._addPath(this);
          },
          onRemove: function() {
            this._renderer._removePath(this);
          },
          // @method redraw(): this
          // Redraws the layer. Sometimes useful after you changed the coordinates that the path uses.
          redraw: function() {
            if (this._map) {
              this._renderer._updatePath(this);
            }
            return this;
          },
          // @method setStyle(style: Path options): this
          // Changes the appearance of a Path based on the options in the `Path options` object.
          setStyle: function(style2) {
            setOptions(this, style2);
            if (this._renderer) {
              this._renderer._updateStyle(this);
              if (this.options.stroke && style2 && Object.prototype.hasOwnProperty.call(style2, "weight")) {
                this._updateBounds();
              }
            }
            return this;
          },
          // @method bringToFront(): this
          // Brings the layer to the top of all path layers.
          bringToFront: function() {
            if (this._renderer) {
              this._renderer._bringToFront(this);
            }
            return this;
          },
          // @method bringToBack(): this
          // Brings the layer to the bottom of all path layers.
          bringToBack: function() {
            if (this._renderer) {
              this._renderer._bringToBack(this);
            }
            return this;
          },
          getElement: function() {
            return this._path;
          },
          _reset: function() {
            this._project();
            this._update();
          },
          _clickTolerance: function() {
            return (this.options.stroke ? this.options.weight / 2 : 0) + (this._renderer.options.tolerance || 0);
          }
        });
        var CircleMarker = Path.extend({
          // @section
          // @aka CircleMarker options
          options: {
            fill: true,
            // @option radius: Number = 10
            // Radius of the circle marker, in pixels
            radius: 10
          },
          initialize: function(latlng, options) {
            setOptions(this, options);
            this._latlng = toLatLng(latlng);
            this._radius = this.options.radius;
          },
          // @method setLatLng(latLng: LatLng): this
          // Sets the position of a circle marker to a new location.
          setLatLng: function(latlng) {
            var oldLatLng = this._latlng;
            this._latlng = toLatLng(latlng);
            this.redraw();
            return this.fire("move", { oldLatLng, latlng: this._latlng });
          },
          // @method getLatLng(): LatLng
          // Returns the current geographical position of the circle marker
          getLatLng: function() {
            return this._latlng;
          },
          // @method setRadius(radius: Number): this
          // Sets the radius of a circle marker. Units are in pixels.
          setRadius: function(radius) {
            this.options.radius = this._radius = radius;
            return this.redraw();
          },
          // @method getRadius(): Number
          // Returns the current radius of the circle
          getRadius: function() {
            return this._radius;
          },
          setStyle: function(options) {
            var radius = options && options.radius || this._radius;
            Path.prototype.setStyle.call(this, options);
            this.setRadius(radius);
            return this;
          },
          _project: function() {
            this._point = this._map.latLngToLayerPoint(this._latlng);
            this._updateBounds();
          },
          _updateBounds: function() {
            var r3 = this._radius, r22 = this._radiusY || r3, w3 = this._clickTolerance(), p3 = [r3 + w3, r22 + w3];
            this._pxBounds = new Bounds(this._point.subtract(p3), this._point.add(p3));
          },
          _update: function() {
            if (this._map) {
              this._updatePath();
            }
          },
          _updatePath: function() {
            this._renderer._updateCircle(this);
          },
          _empty: function() {
            return this._radius && !this._renderer._bounds.intersects(this._pxBounds);
          },
          // Needed by the `Canvas` renderer for interactivity
          _containsPoint: function(p3) {
            return p3.distanceTo(this._point) <= this._radius + this._clickTolerance();
          }
        });
        function circleMarker(latlng, options) {
          return new CircleMarker(latlng, options);
        }
        var Circle = CircleMarker.extend({
          initialize: function(latlng, options, legacyOptions) {
            if (typeof options === "number") {
              options = extend({}, legacyOptions, { radius: options });
            }
            setOptions(this, options);
            this._latlng = toLatLng(latlng);
            if (isNaN(this.options.radius)) {
              throw new Error("Circle radius cannot be NaN");
            }
            this._mRadius = this.options.radius;
          },
          // @method setRadius(radius: Number): this
          // Sets the radius of a circle. Units are in meters.
          setRadius: function(radius) {
            this._mRadius = radius;
            return this.redraw();
          },
          // @method getRadius(): Number
          // Returns the current radius of a circle. Units are in meters.
          getRadius: function() {
            return this._mRadius;
          },
          // @method getBounds(): LatLngBounds
          // Returns the `LatLngBounds` of the path.
          getBounds: function() {
            var half = [this._radius, this._radiusY || this._radius];
            return new LatLngBounds(
              this._map.layerPointToLatLng(this._point.subtract(half)),
              this._map.layerPointToLatLng(this._point.add(half))
            );
          },
          setStyle: Path.prototype.setStyle,
          _project: function() {
            var lng = this._latlng.lng, lat = this._latlng.lat, map = this._map, crs = map.options.crs;
            if (crs.distance === Earth.distance) {
              var d3 = Math.PI / 180, latR = this._mRadius / Earth.R / d3, top = map.project([lat + latR, lng]), bottom = map.project([lat - latR, lng]), p3 = top.add(bottom).divideBy(2), lat2 = map.unproject(p3).lat, lngR = Math.acos((Math.cos(latR * d3) - Math.sin(lat * d3) * Math.sin(lat2 * d3)) / (Math.cos(lat * d3) * Math.cos(lat2 * d3))) / d3;
              if (isNaN(lngR) || lngR === 0) {
                lngR = latR / Math.cos(Math.PI / 180 * lat);
              }
              this._point = p3.subtract(map.getPixelOrigin());
              this._radius = isNaN(lngR) ? 0 : p3.x - map.project([lat2, lng - lngR]).x;
              this._radiusY = p3.y - top.y;
            } else {
              var latlng2 = crs.unproject(crs.project(this._latlng).subtract([this._mRadius, 0]));
              this._point = map.latLngToLayerPoint(this._latlng);
              this._radius = this._point.x - map.latLngToLayerPoint(latlng2).x;
            }
            this._updateBounds();
          }
        });
        function circle(latlng, options, legacyOptions) {
          return new Circle(latlng, options, legacyOptions);
        }
        var Polyline = Path.extend({
          // @section
          // @aka Polyline options
          options: {
            // @option smoothFactor: Number = 1.0
            // How much to simplify the polyline on each zoom level. More means
            // better performance and smoother look, and less means more accurate representation.
            smoothFactor: 1,
            // @option noClip: Boolean = false
            // Disable polyline clipping.
            noClip: false
          },
          initialize: function(latlngs, options) {
            setOptions(this, options);
            this._setLatLngs(latlngs);
          },
          // @method getLatLngs(): LatLng[]
          // Returns an array of the points in the path, or nested arrays of points in case of multi-polyline.
          getLatLngs: function() {
            return this._latlngs;
          },
          // @method setLatLngs(latlngs: LatLng[]): this
          // Replaces all the points in the polyline with the given array of geographical points.
          setLatLngs: function(latlngs) {
            this._setLatLngs(latlngs);
            return this.redraw();
          },
          // @method isEmpty(): Boolean
          // Returns `true` if the Polyline has no LatLngs.
          isEmpty: function() {
            return !this._latlngs.length;
          },
          // @method closestLayerPoint(p: Point): Point
          // Returns the point closest to `p` on the Polyline.
          closestLayerPoint: function(p3) {
            var minDistance = Infinity, minPoint = null, closest = _sqClosestPointOnSegment, p1, p22;
            for (var j3 = 0, jLen = this._parts.length; j3 < jLen; j3++) {
              var points = this._parts[j3];
              for (var i4 = 1, len = points.length; i4 < len; i4++) {
                p1 = points[i4 - 1];
                p22 = points[i4];
                var sqDist = closest(p3, p1, p22, true);
                if (sqDist < minDistance) {
                  minDistance = sqDist;
                  minPoint = closest(p3, p1, p22);
                }
              }
            }
            if (minPoint) {
              minPoint.distance = Math.sqrt(minDistance);
            }
            return minPoint;
          },
          // @method getCenter(): LatLng
          // Returns the center ([centroid](https://en.wikipedia.org/wiki/Centroid)) of the polyline.
          getCenter: function() {
            if (!this._map) {
              throw new Error("Must add layer to map before using getCenter()");
            }
            return polylineCenter(this._defaultShape(), this._map.options.crs);
          },
          // @method getBounds(): LatLngBounds
          // Returns the `LatLngBounds` of the path.
          getBounds: function() {
            return this._bounds;
          },
          // @method addLatLng(latlng: LatLng, latlngs?: LatLng[]): this
          // Adds a given point to the polyline. By default, adds to the first ring of
          // the polyline in case of a multi-polyline, but can be overridden by passing
          // a specific ring as a LatLng array (that you can earlier access with [`getLatLngs`](#polyline-getlatlngs)).
          addLatLng: function(latlng, latlngs) {
            latlngs = latlngs || this._defaultShape();
            latlng = toLatLng(latlng);
            latlngs.push(latlng);
            this._bounds.extend(latlng);
            return this.redraw();
          },
          _setLatLngs: function(latlngs) {
            this._bounds = new LatLngBounds();
            this._latlngs = this._convertLatLngs(latlngs);
          },
          _defaultShape: function() {
            return isFlat(this._latlngs) ? this._latlngs : this._latlngs[0];
          },
          // recursively convert latlngs input into actual LatLng instances; calculate bounds along the way
          _convertLatLngs: function(latlngs) {
            var result = [], flat = isFlat(latlngs);
            for (var i4 = 0, len = latlngs.length; i4 < len; i4++) {
              if (flat) {
                result[i4] = toLatLng(latlngs[i4]);
                this._bounds.extend(result[i4]);
              } else {
                result[i4] = this._convertLatLngs(latlngs[i4]);
              }
            }
            return result;
          },
          _project: function() {
            var pxBounds = new Bounds();
            this._rings = [];
            this._projectLatlngs(this._latlngs, this._rings, pxBounds);
            if (this._bounds.isValid() && pxBounds.isValid()) {
              this._rawPxBounds = pxBounds;
              this._updateBounds();
            }
          },
          _updateBounds: function() {
            var w3 = this._clickTolerance(), p3 = new Point(w3, w3);
            if (!this._rawPxBounds) {
              return;
            }
            this._pxBounds = new Bounds([
              this._rawPxBounds.min.subtract(p3),
              this._rawPxBounds.max.add(p3)
            ]);
          },
          // recursively turns latlngs into a set of rings with projected coordinates
          _projectLatlngs: function(latlngs, result, projectedBounds) {
            var flat = latlngs[0] instanceof LatLng, len = latlngs.length, i4, ring;
            if (flat) {
              ring = [];
              for (i4 = 0; i4 < len; i4++) {
                ring[i4] = this._map.latLngToLayerPoint(latlngs[i4]);
                projectedBounds.extend(ring[i4]);
              }
              result.push(ring);
            } else {
              for (i4 = 0; i4 < len; i4++) {
                this._projectLatlngs(latlngs[i4], result, projectedBounds);
              }
            }
          },
          // clip polyline by renderer bounds so that we have less to render for performance
          _clipPoints: function() {
            var bounds = this._renderer._bounds;
            this._parts = [];
            if (!this._pxBounds || !this._pxBounds.intersects(bounds)) {
              return;
            }
            if (this.options.noClip) {
              this._parts = this._rings;
              return;
            }
            var parts = this._parts, i4, j3, k3, len, len2, segment, points;
            for (i4 = 0, k3 = 0, len = this._rings.length; i4 < len; i4++) {
              points = this._rings[i4];
              for (j3 = 0, len2 = points.length; j3 < len2 - 1; j3++) {
                segment = clipSegment(points[j3], points[j3 + 1], bounds, j3, true);
                if (!segment) {
                  continue;
                }
                parts[k3] = parts[k3] || [];
                parts[k3].push(segment[0]);
                if (segment[1] !== points[j3 + 1] || j3 === len2 - 2) {
                  parts[k3].push(segment[1]);
                  k3++;
                }
              }
            }
          },
          // simplify each clipped part of the polyline for performance
          _simplifyPoints: function() {
            var parts = this._parts, tolerance = this.options.smoothFactor;
            for (var i4 = 0, len = parts.length; i4 < len; i4++) {
              parts[i4] = simplify(parts[i4], tolerance);
            }
          },
          _update: function() {
            if (!this._map) {
              return;
            }
            this._clipPoints();
            this._simplifyPoints();
            this._updatePath();
          },
          _updatePath: function() {
            this._renderer._updatePoly(this);
          },
          // Needed by the `Canvas` renderer for interactivity
          _containsPoint: function(p3, closed) {
            var i4, j3, k3, len, len2, part, w3 = this._clickTolerance();
            if (!this._pxBounds || !this._pxBounds.contains(p3)) {
              return false;
            }
            for (i4 = 0, len = this._parts.length; i4 < len; i4++) {
              part = this._parts[i4];
              for (j3 = 0, len2 = part.length, k3 = len2 - 1; j3 < len2; k3 = j3++) {
                if (!closed && j3 === 0) {
                  continue;
                }
                if (pointToSegmentDistance(p3, part[k3], part[j3]) <= w3) {
                  return true;
                }
              }
            }
            return false;
          }
        });
        function polyline(latlngs, options) {
          return new Polyline(latlngs, options);
        }
        Polyline._flat = _flat;
        var Polygon = Polyline.extend({
          options: {
            fill: true
          },
          isEmpty: function() {
            return !this._latlngs.length || !this._latlngs[0].length;
          },
          // @method getCenter(): LatLng
          // Returns the center ([centroid](http://en.wikipedia.org/wiki/Centroid)) of the Polygon.
          getCenter: function() {
            if (!this._map) {
              throw new Error("Must add layer to map before using getCenter()");
            }
            return polygonCenter(this._defaultShape(), this._map.options.crs);
          },
          _convertLatLngs: function(latlngs) {
            var result = Polyline.prototype._convertLatLngs.call(this, latlngs), len = result.length;
            if (len >= 2 && result[0] instanceof LatLng && result[0].equals(result[len - 1])) {
              result.pop();
            }
            return result;
          },
          _setLatLngs: function(latlngs) {
            Polyline.prototype._setLatLngs.call(this, latlngs);
            if (isFlat(this._latlngs)) {
              this._latlngs = [this._latlngs];
            }
          },
          _defaultShape: function() {
            return isFlat(this._latlngs[0]) ? this._latlngs[0] : this._latlngs[0][0];
          },
          _clipPoints: function() {
            var bounds = this._renderer._bounds, w3 = this.options.weight, p3 = new Point(w3, w3);
            bounds = new Bounds(bounds.min.subtract(p3), bounds.max.add(p3));
            this._parts = [];
            if (!this._pxBounds || !this._pxBounds.intersects(bounds)) {
              return;
            }
            if (this.options.noClip) {
              this._parts = this._rings;
              return;
            }
            for (var i4 = 0, len = this._rings.length, clipped; i4 < len; i4++) {
              clipped = clipPolygon(this._rings[i4], bounds, true);
              if (clipped.length) {
                this._parts.push(clipped);
              }
            }
          },
          _updatePath: function() {
            this._renderer._updatePoly(this, true);
          },
          // Needed by the `Canvas` renderer for interactivity
          _containsPoint: function(p3) {
            var inside = false, part, p1, p22, i4, j3, k3, len, len2;
            if (!this._pxBounds || !this._pxBounds.contains(p3)) {
              return false;
            }
            for (i4 = 0, len = this._parts.length; i4 < len; i4++) {
              part = this._parts[i4];
              for (j3 = 0, len2 = part.length, k3 = len2 - 1; j3 < len2; k3 = j3++) {
                p1 = part[j3];
                p22 = part[k3];
                if (p1.y > p3.y !== p22.y > p3.y && p3.x < (p22.x - p1.x) * (p3.y - p1.y) / (p22.y - p1.y) + p1.x) {
                  inside = !inside;
                }
              }
            }
            return inside || Polyline.prototype._containsPoint.call(this, p3, true);
          }
        });
        function polygon(latlngs, options) {
          return new Polygon(latlngs, options);
        }
        var GeoJSON = FeatureGroup.extend({
          /* @section
           * @aka GeoJSON options
           *
           * @option pointToLayer: Function = *
           * A `Function` defining how GeoJSON points spawn Leaflet layers. It is internally
           * called when data is added, passing the GeoJSON point feature and its `LatLng`.
           * The default is to spawn a default `Marker`:
           * ```js
           * function(geoJsonPoint, latlng) {
           * 	return L.marker(latlng);
           * }
           * ```
           *
           * @option style: Function = *
           * A `Function` defining the `Path options` for styling GeoJSON lines and polygons,
           * called internally when data is added.
           * The default value is to not override any defaults:
           * ```js
           * function (geoJsonFeature) {
           * 	return {}
           * }
           * ```
           *
           * @option onEachFeature: Function = *
           * A `Function` that will be called once for each created `Feature`, after it has
           * been created and styled. Useful for attaching events and popups to features.
           * The default is to do nothing with the newly created layers:
           * ```js
           * function (feature, layer) {}
           * ```
           *
           * @option filter: Function = *
           * A `Function` that will be used to decide whether to include a feature or not.
           * The default is to include all features:
           * ```js
           * function (geoJsonFeature) {
           * 	return true;
           * }
           * ```
           * Note: dynamically changing the `filter` option will have effect only on newly
           * added data. It will _not_ re-evaluate already included features.
           *
           * @option coordsToLatLng: Function = *
           * A `Function` that will be used for converting GeoJSON coordinates to `LatLng`s.
           * The default is the `coordsToLatLng` static method.
           *
           * @option markersInheritOptions: Boolean = false
           * Whether default Markers for "Point" type Features inherit from group options.
           */
          initialize: function(geojson, options) {
            setOptions(this, options);
            this._layers = {};
            if (geojson) {
              this.addData(geojson);
            }
          },
          // @method addData( <GeoJSON> data ): this
          // Adds a GeoJSON object to the layer.
          addData: function(geojson) {
            var features = isArray(geojson) ? geojson : geojson.features, i4, len, feature;
            if (features) {
              for (i4 = 0, len = features.length; i4 < len; i4++) {
                feature = features[i4];
                if (feature.geometries || feature.geometry || feature.features || feature.coordinates) {
                  this.addData(feature);
                }
              }
              return this;
            }
            var options = this.options;
            if (options.filter && !options.filter(geojson)) {
              return this;
            }
            var layer = geometryToLayer(geojson, options);
            if (!layer) {
              return this;
            }
            layer.feature = asFeature(geojson);
            layer.defaultOptions = layer.options;
            this.resetStyle(layer);
            if (options.onEachFeature) {
              options.onEachFeature(geojson, layer);
            }
            return this.addLayer(layer);
          },
          // @method resetStyle( <Path> layer? ): this
          // Resets the given vector layer's style to the original GeoJSON style, useful for resetting style after hover events.
          // If `layer` is omitted, the style of all features in the current layer is reset.
          resetStyle: function(layer) {
            if (layer === void 0) {
              return this.eachLayer(this.resetStyle, this);
            }
            layer.options = extend({}, layer.defaultOptions);
            this._setLayerStyle(layer, this.options.style);
            return this;
          },
          // @method setStyle( <Function> style ): this
          // Changes styles of GeoJSON vector layers with the given style function.
          setStyle: function(style2) {
            return this.eachLayer(function(layer) {
              this._setLayerStyle(layer, style2);
            }, this);
          },
          _setLayerStyle: function(layer, style2) {
            if (layer.setStyle) {
              if (typeof style2 === "function") {
                style2 = style2(layer.feature);
              }
              layer.setStyle(style2);
            }
          }
        });
        function geometryToLayer(geojson, options) {
          var geometry = geojson.type === "Feature" ? geojson.geometry : geojson, coords = geometry ? geometry.coordinates : null, layers2 = [], pointToLayer = options && options.pointToLayer, _coordsToLatLng = options && options.coordsToLatLng || coordsToLatLng, latlng, latlngs, i4, len;
          if (!coords && !geometry) {
            return null;
          }
          switch (geometry.type) {
            case "Point":
              latlng = _coordsToLatLng(coords);
              return _pointToLayer(pointToLayer, geojson, latlng, options);
            case "MultiPoint":
              for (i4 = 0, len = coords.length; i4 < len; i4++) {
                latlng = _coordsToLatLng(coords[i4]);
                layers2.push(_pointToLayer(pointToLayer, geojson, latlng, options));
              }
              return new FeatureGroup(layers2);
            case "LineString":
            case "MultiLineString":
              latlngs = coordsToLatLngs(coords, geometry.type === "LineString" ? 0 : 1, _coordsToLatLng);
              return new Polyline(latlngs, options);
            case "Polygon":
            case "MultiPolygon":
              latlngs = coordsToLatLngs(coords, geometry.type === "Polygon" ? 1 : 2, _coordsToLatLng);
              return new Polygon(latlngs, options);
            case "GeometryCollection":
              for (i4 = 0, len = geometry.geometries.length; i4 < len; i4++) {
                var geoLayer = geometryToLayer({
                  geometry: geometry.geometries[i4],
                  type: "Feature",
                  properties: geojson.properties
                }, options);
                if (geoLayer) {
                  layers2.push(geoLayer);
                }
              }
              return new FeatureGroup(layers2);
            case "FeatureCollection":
              for (i4 = 0, len = geometry.features.length; i4 < len; i4++) {
                var featureLayer = geometryToLayer(geometry.features[i4], options);
                if (featureLayer) {
                  layers2.push(featureLayer);
                }
              }
              return new FeatureGroup(layers2);
            default:
              throw new Error("Invalid GeoJSON object.");
          }
        }
        function _pointToLayer(pointToLayerFn, geojson, latlng, options) {
          return pointToLayerFn ? pointToLayerFn(geojson, latlng) : new Marker(latlng, options && options.markersInheritOptions && options);
        }
        function coordsToLatLng(coords) {
          return new LatLng(coords[1], coords[0], coords[2]);
        }
        function coordsToLatLngs(coords, levelsDeep, _coordsToLatLng) {
          var latlngs = [];
          for (var i4 = 0, len = coords.length, latlng; i4 < len; i4++) {
            latlng = levelsDeep ? coordsToLatLngs(coords[i4], levelsDeep - 1, _coordsToLatLng) : (_coordsToLatLng || coordsToLatLng)(coords[i4]);
            latlngs.push(latlng);
          }
          return latlngs;
        }
        function latLngToCoords(latlng, precision) {
          latlng = toLatLng(latlng);
          return latlng.alt !== void 0 ? [formatNum(latlng.lng, precision), formatNum(latlng.lat, precision), formatNum(latlng.alt, precision)] : [formatNum(latlng.lng, precision), formatNum(latlng.lat, precision)];
        }
        function latLngsToCoords(latlngs, levelsDeep, closed, precision) {
          var coords = [];
          for (var i4 = 0, len = latlngs.length; i4 < len; i4++) {
            coords.push(levelsDeep ? latLngsToCoords(latlngs[i4], isFlat(latlngs[i4]) ? 0 : levelsDeep - 1, closed, precision) : latLngToCoords(latlngs[i4], precision));
          }
          if (!levelsDeep && closed && coords.length > 0) {
            coords.push(coords[0].slice());
          }
          return coords;
        }
        function getFeature(layer, newGeometry) {
          return layer.feature ? extend({}, layer.feature, { geometry: newGeometry }) : asFeature(newGeometry);
        }
        function asFeature(geojson) {
          if (geojson.type === "Feature" || geojson.type === "FeatureCollection") {
            return geojson;
          }
          return {
            type: "Feature",
            properties: {},
            geometry: geojson
          };
        }
        var PointToGeoJSON = {
          toGeoJSON: function(precision) {
            return getFeature(this, {
              type: "Point",
              coordinates: latLngToCoords(this.getLatLng(), precision)
            });
          }
        };
        Marker.include(PointToGeoJSON);
        Circle.include(PointToGeoJSON);
        CircleMarker.include(PointToGeoJSON);
        Polyline.include({
          toGeoJSON: function(precision) {
            var multi = !isFlat(this._latlngs);
            var coords = latLngsToCoords(this._latlngs, multi ? 1 : 0, false, precision);
            return getFeature(this, {
              type: (multi ? "Multi" : "") + "LineString",
              coordinates: coords
            });
          }
        });
        Polygon.include({
          toGeoJSON: function(precision) {
            var holes = !isFlat(this._latlngs), multi = holes && !isFlat(this._latlngs[0]);
            var coords = latLngsToCoords(this._latlngs, multi ? 2 : holes ? 1 : 0, true, precision);
            if (!holes) {
              coords = [coords];
            }
            return getFeature(this, {
              type: (multi ? "Multi" : "") + "Polygon",
              coordinates: coords
            });
          }
        });
        LayerGroup.include({
          toMultiPoint: function(precision) {
            var coords = [];
            this.eachLayer(function(layer) {
              coords.push(layer.toGeoJSON(precision).geometry.coordinates);
            });
            return getFeature(this, {
              type: "MultiPoint",
              coordinates: coords
            });
          },
          // @method toGeoJSON(precision?: Number|false): Object
          // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
          // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the layer group (as a GeoJSON `FeatureCollection`, `GeometryCollection`, or `MultiPoint`).
          toGeoJSON: function(precision) {
            var type = this.feature && this.feature.geometry && this.feature.geometry.type;
            if (type === "MultiPoint") {
              return this.toMultiPoint(precision);
            }
            var isGeometryCollection = type === "GeometryCollection", jsons = [];
            this.eachLayer(function(layer) {
              if (layer.toGeoJSON) {
                var json = layer.toGeoJSON(precision);
                if (isGeometryCollection) {
                  jsons.push(json.geometry);
                } else {
                  var feature = asFeature(json);
                  if (feature.type === "FeatureCollection") {
                    jsons.push.apply(jsons, feature.features);
                  } else {
                    jsons.push(feature);
                  }
                }
              }
            });
            if (isGeometryCollection) {
              return getFeature(this, {
                geometries: jsons,
                type: "GeometryCollection"
              });
            }
            return {
              type: "FeatureCollection",
              features: jsons
            };
          }
        });
        function geoJSON(geojson, options) {
          return new GeoJSON(geojson, options);
        }
        var geoJson = geoJSON;
        var ImageOverlay = Layer.extend({
          // @section
          // @aka ImageOverlay options
          options: {
            // @option opacity: Number = 1.0
            // The opacity of the image overlay.
            opacity: 1,
            // @option alt: String = ''
            // Text for the `alt` attribute of the image (useful for accessibility).
            alt: "",
            // @option interactive: Boolean = false
            // If `true`, the image overlay will emit [mouse events](#interactive-layer) when clicked or hovered.
            interactive: false,
            // @option crossOrigin: Boolean|String = false
            // Whether the crossOrigin attribute will be added to the image.
            // If a String is provided, the image will have its crossOrigin attribute set to the String provided. This is needed if you want to access image pixel data.
            // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
            crossOrigin: false,
            // @option errorOverlayUrl: String = ''
            // URL to the overlay image to show in place of the overlay that failed to load.
            errorOverlayUrl: "",
            // @option zIndex: Number = 1
            // The explicit [zIndex](https://developer.mozilla.org/docs/Web/CSS/CSS_Positioning/Understanding_z_index) of the overlay layer.
            zIndex: 1,
            // @option className: String = ''
            // A custom class name to assign to the image. Empty by default.
            className: ""
          },
          initialize: function(url, bounds, options) {
            this._url = url;
            this._bounds = toLatLngBounds(bounds);
            setOptions(this, options);
          },
          onAdd: function() {
            if (!this._image) {
              this._initImage();
              if (this.options.opacity < 1) {
                this._updateOpacity();
              }
            }
            if (this.options.interactive) {
              addClass(this._image, "leaflet-interactive");
              this.addInteractiveTarget(this._image);
            }
            this.getPane().appendChild(this._image);
            this._reset();
          },
          onRemove: function() {
            remove(this._image);
            if (this.options.interactive) {
              this.removeInteractiveTarget(this._image);
            }
          },
          // @method setOpacity(opacity: Number): this
          // Sets the opacity of the overlay.
          setOpacity: function(opacity) {
            this.options.opacity = opacity;
            if (this._image) {
              this._updateOpacity();
            }
            return this;
          },
          setStyle: function(styleOpts) {
            if (styleOpts.opacity) {
              this.setOpacity(styleOpts.opacity);
            }
            return this;
          },
          // @method bringToFront(): this
          // Brings the layer to the top of all overlays.
          bringToFront: function() {
            if (this._map) {
              toFront(this._image);
            }
            return this;
          },
          // @method bringToBack(): this
          // Brings the layer to the bottom of all overlays.
          bringToBack: function() {
            if (this._map) {
              toBack(this._image);
            }
            return this;
          },
          // @method setUrl(url: String): this
          // Changes the URL of the image.
          setUrl: function(url) {
            this._url = url;
            if (this._image) {
              this._image.src = url;
            }
            return this;
          },
          // @method setBounds(bounds: LatLngBounds): this
          // Update the bounds that this ImageOverlay covers
          setBounds: function(bounds) {
            this._bounds = toLatLngBounds(bounds);
            if (this._map) {
              this._reset();
            }
            return this;
          },
          getEvents: function() {
            var events = {
              zoom: this._reset,
              viewreset: this._reset
            };
            if (this._zoomAnimated) {
              events.zoomanim = this._animateZoom;
            }
            return events;
          },
          // @method setZIndex(value: Number): this
          // Changes the [zIndex](#imageoverlay-zindex) of the image overlay.
          setZIndex: function(value) {
            this.options.zIndex = value;
            this._updateZIndex();
            return this;
          },
          // @method getBounds(): LatLngBounds
          // Get the bounds that this ImageOverlay covers
          getBounds: function() {
            return this._bounds;
          },
          // @method getElement(): HTMLElement
          // Returns the instance of [`HTMLImageElement`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement)
          // used by this overlay.
          getElement: function() {
            return this._image;
          },
          _initImage: function() {
            var wasElementSupplied = this._url.tagName === "IMG";
            var img = this._image = wasElementSupplied ? this._url : create$1("img");
            addClass(img, "leaflet-image-layer");
            if (this._zoomAnimated) {
              addClass(img, "leaflet-zoom-animated");
            }
            if (this.options.className) {
              addClass(img, this.options.className);
            }
            img.onselectstart = falseFn;
            img.onmousemove = falseFn;
            img.onload = bind(this.fire, this, "load");
            img.onerror = bind(this._overlayOnError, this, "error");
            if (this.options.crossOrigin || this.options.crossOrigin === "") {
              img.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
            }
            if (this.options.zIndex) {
              this._updateZIndex();
            }
            if (wasElementSupplied) {
              this._url = img.src;
              return;
            }
            img.src = this._url;
            img.alt = this.options.alt;
          },
          _animateZoom: function(e3) {
            var scale2 = this._map.getZoomScale(e3.zoom), offset = this._map._latLngBoundsToNewLayerBounds(this._bounds, e3.zoom, e3.center).min;
            setTransform(this._image, offset, scale2);
          },
          _reset: function() {
            var image = this._image, bounds = new Bounds(
              this._map.latLngToLayerPoint(this._bounds.getNorthWest()),
              this._map.latLngToLayerPoint(this._bounds.getSouthEast())
            ), size = bounds.getSize();
            setPosition(image, bounds.min);
            image.style.width = size.x + "px";
            image.style.height = size.y + "px";
          },
          _updateOpacity: function() {
            setOpacity(this._image, this.options.opacity);
          },
          _updateZIndex: function() {
            if (this._image && this.options.zIndex !== void 0 && this.options.zIndex !== null) {
              this._image.style.zIndex = this.options.zIndex;
            }
          },
          _overlayOnError: function() {
            this.fire("error");
            var errorUrl = this.options.errorOverlayUrl;
            if (errorUrl && this._url !== errorUrl) {
              this._url = errorUrl;
              this._image.src = errorUrl;
            }
          },
          // @method getCenter(): LatLng
          // Returns the center of the ImageOverlay.
          getCenter: function() {
            return this._bounds.getCenter();
          }
        });
        var imageOverlay = function(url, bounds, options) {
          return new ImageOverlay(url, bounds, options);
        };
        var VideoOverlay = ImageOverlay.extend({
          // @section
          // @aka VideoOverlay options
          options: {
            // @option autoplay: Boolean = true
            // Whether the video starts playing automatically when loaded.
            // On some browsers autoplay will only work with `muted: true`
            autoplay: true,
            // @option loop: Boolean = true
            // Whether the video will loop back to the beginning when played.
            loop: true,
            // @option keepAspectRatio: Boolean = true
            // Whether the video will save aspect ratio after the projection.
            // Relevant for supported browsers. See [browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit)
            keepAspectRatio: true,
            // @option muted: Boolean = false
            // Whether the video starts on mute when loaded.
            muted: false,
            // @option playsInline: Boolean = true
            // Mobile browsers will play the video right where it is instead of open it up in fullscreen mode.
            playsInline: true
          },
          _initImage: function() {
            var wasElementSupplied = this._url.tagName === "VIDEO";
            var vid = this._image = wasElementSupplied ? this._url : create$1("video");
            addClass(vid, "leaflet-image-layer");
            if (this._zoomAnimated) {
              addClass(vid, "leaflet-zoom-animated");
            }
            if (this.options.className) {
              addClass(vid, this.options.className);
            }
            vid.onselectstart = falseFn;
            vid.onmousemove = falseFn;
            vid.onloadeddata = bind(this.fire, this, "load");
            if (wasElementSupplied) {
              var sourceElements = vid.getElementsByTagName("source");
              var sources = [];
              for (var j3 = 0; j3 < sourceElements.length; j3++) {
                sources.push(sourceElements[j3].src);
              }
              this._url = sourceElements.length > 0 ? sources : [vid.src];
              return;
            }
            if (!isArray(this._url)) {
              this._url = [this._url];
            }
            if (!this.options.keepAspectRatio && Object.prototype.hasOwnProperty.call(vid.style, "objectFit")) {
              vid.style["objectFit"] = "fill";
            }
            vid.autoplay = !!this.options.autoplay;
            vid.loop = !!this.options.loop;
            vid.muted = !!this.options.muted;
            vid.playsInline = !!this.options.playsInline;
            for (var i4 = 0; i4 < this._url.length; i4++) {
              var source = create$1("source");
              source.src = this._url[i4];
              vid.appendChild(source);
            }
          }
          // @method getElement(): HTMLVideoElement
          // Returns the instance of [`HTMLVideoElement`](https://developer.mozilla.org/docs/Web/API/HTMLVideoElement)
          // used by this overlay.
        });
        function videoOverlay(video, bounds, options) {
          return new VideoOverlay(video, bounds, options);
        }
        var SVGOverlay = ImageOverlay.extend({
          _initImage: function() {
            var el = this._image = this._url;
            addClass(el, "leaflet-image-layer");
            if (this._zoomAnimated) {
              addClass(el, "leaflet-zoom-animated");
            }
            if (this.options.className) {
              addClass(el, this.options.className);
            }
            el.onselectstart = falseFn;
            el.onmousemove = falseFn;
          }
          // @method getElement(): SVGElement
          // Returns the instance of [`SVGElement`](https://developer.mozilla.org/docs/Web/API/SVGElement)
          // used by this overlay.
        });
        function svgOverlay(el, bounds, options) {
          return new SVGOverlay(el, bounds, options);
        }
        var DivOverlay = Layer.extend({
          // @section
          // @aka DivOverlay options
          options: {
            // @option interactive: Boolean = false
            // If true, the popup/tooltip will listen to the mouse events.
            interactive: false,
            // @option offset: Point = Point(0, 0)
            // The offset of the overlay position.
            offset: [0, 0],
            // @option className: String = ''
            // A custom CSS class name to assign to the overlay.
            className: "",
            // @option pane: String = undefined
            // `Map pane` where the overlay will be added.
            pane: void 0,
            // @option content: String|HTMLElement|Function = ''
            // Sets the HTML content of the overlay while initializing. If a function is passed the source layer will be
            // passed to the function. The function should return a `String` or `HTMLElement` to be used in the overlay.
            content: ""
          },
          initialize: function(options, source) {
            if (options && (options instanceof LatLng || isArray(options))) {
              this._latlng = toLatLng(options);
              setOptions(this, source);
            } else {
              setOptions(this, options);
              this._source = source;
            }
            if (this.options.content) {
              this._content = this.options.content;
            }
          },
          // @method openOn(map: Map): this
          // Adds the overlay to the map.
          // Alternative to `map.openPopup(popup)`/`.openTooltip(tooltip)`.
          openOn: function(map) {
            map = arguments.length ? map : this._source._map;
            if (!map.hasLayer(this)) {
              map.addLayer(this);
            }
            return this;
          },
          // @method close(): this
          // Closes the overlay.
          // Alternative to `map.closePopup(popup)`/`.closeTooltip(tooltip)`
          // and `layer.closePopup()`/`.closeTooltip()`.
          close: function() {
            if (this._map) {
              this._map.removeLayer(this);
            }
            return this;
          },
          // @method toggle(layer?: Layer): this
          // Opens or closes the overlay bound to layer depending on its current state.
          // Argument may be omitted only for overlay bound to layer.
          // Alternative to `layer.togglePopup()`/`.toggleTooltip()`.
          toggle: function(layer) {
            if (this._map) {
              this.close();
            } else {
              if (arguments.length) {
                this._source = layer;
              } else {
                layer = this._source;
              }
              this._prepareOpen();
              this.openOn(layer._map);
            }
            return this;
          },
          onAdd: function(map) {
            this._zoomAnimated = map._zoomAnimated;
            if (!this._container) {
              this._initLayout();
            }
            if (map._fadeAnimated) {
              setOpacity(this._container, 0);
            }
            clearTimeout(this._removeTimeout);
            this.getPane().appendChild(this._container);
            this.update();
            if (map._fadeAnimated) {
              setOpacity(this._container, 1);
            }
            this.bringToFront();
            if (this.options.interactive) {
              addClass(this._container, "leaflet-interactive");
              this.addInteractiveTarget(this._container);
            }
          },
          onRemove: function(map) {
            if (map._fadeAnimated) {
              setOpacity(this._container, 0);
              this._removeTimeout = setTimeout(bind(remove, void 0, this._container), 200);
            } else {
              remove(this._container);
            }
            if (this.options.interactive) {
              removeClass(this._container, "leaflet-interactive");
              this.removeInteractiveTarget(this._container);
            }
          },
          // @namespace DivOverlay
          // @method getLatLng: LatLng
          // Returns the geographical point of the overlay.
          getLatLng: function() {
            return this._latlng;
          },
          // @method setLatLng(latlng: LatLng): this
          // Sets the geographical point where the overlay will open.
          setLatLng: function(latlng) {
            this._latlng = toLatLng(latlng);
            if (this._map) {
              this._updatePosition();
              this._adjustPan();
            }
            return this;
          },
          // @method getContent: String|HTMLElement
          // Returns the content of the overlay.
          getContent: function() {
            return this._content;
          },
          // @method setContent(htmlContent: String|HTMLElement|Function): this
          // Sets the HTML content of the overlay. If a function is passed the source layer will be passed to the function.
          // The function should return a `String` or `HTMLElement` to be used in the overlay.
          setContent: function(content) {
            this._content = content;
            this.update();
            return this;
          },
          // @method getElement: String|HTMLElement
          // Returns the HTML container of the overlay.
          getElement: function() {
            return this._container;
          },
          // @method update: null
          // Updates the overlay content, layout and position. Useful for updating the overlay after something inside changed, e.g. image loaded.
          update: function() {
            if (!this._map) {
              return;
            }
            this._container.style.visibility = "hidden";
            this._updateContent();
            this._updateLayout();
            this._updatePosition();
            this._container.style.visibility = "";
            this._adjustPan();
          },
          getEvents: function() {
            var events = {
              zoom: this._updatePosition,
              viewreset: this._updatePosition
            };
            if (this._zoomAnimated) {
              events.zoomanim = this._animateZoom;
            }
            return events;
          },
          // @method isOpen: Boolean
          // Returns `true` when the overlay is visible on the map.
          isOpen: function() {
            return !!this._map && this._map.hasLayer(this);
          },
          // @method bringToFront: this
          // Brings this overlay in front of other overlays (in the same map pane).
          bringToFront: function() {
            if (this._map) {
              toFront(this._container);
            }
            return this;
          },
          // @method bringToBack: this
          // Brings this overlay to the back of other overlays (in the same map pane).
          bringToBack: function() {
            if (this._map) {
              toBack(this._container);
            }
            return this;
          },
          // prepare bound overlay to open: update latlng pos / content source (for FeatureGroup)
          _prepareOpen: function(latlng) {
            var source = this._source;
            if (!source._map) {
              return false;
            }
            if (source instanceof FeatureGroup) {
              source = null;
              var layers2 = this._source._layers;
              for (var id in layers2) {
                if (layers2[id]._map) {
                  source = layers2[id];
                  break;
                }
              }
              if (!source) {
                return false;
              }
              this._source = source;
            }
            if (!latlng) {
              if (source.getCenter) {
                latlng = source.getCenter();
              } else if (source.getLatLng) {
                latlng = source.getLatLng();
              } else if (source.getBounds) {
                latlng = source.getBounds().getCenter();
              } else {
                throw new Error("Unable to get source layer LatLng.");
              }
            }
            this.setLatLng(latlng);
            if (this._map) {
              this.update();
            }
            return true;
          },
          _updateContent: function() {
            if (!this._content) {
              return;
            }
            var node = this._contentNode;
            var content = typeof this._content === "function" ? this._content(this._source || this) : this._content;
            if (typeof content === "string") {
              node.innerHTML = content;
            } else {
              while (node.hasChildNodes()) {
                node.removeChild(node.firstChild);
              }
              node.appendChild(content);
            }
            this.fire("contentupdate");
          },
          _updatePosition: function() {
            if (!this._map) {
              return;
            }
            var pos = this._map.latLngToLayerPoint(this._latlng), offset = toPoint(this.options.offset), anchor = this._getAnchor();
            if (this._zoomAnimated) {
              setPosition(this._container, pos.add(anchor));
            } else {
              offset = offset.add(pos).add(anchor);
            }
            var bottom = this._containerBottom = -offset.y, left = this._containerLeft = -Math.round(this._containerWidth / 2) + offset.x;
            this._container.style.bottom = bottom + "px";
            this._container.style.left = left + "px";
          },
          _getAnchor: function() {
            return [0, 0];
          }
        });
        Map2.include({
          _initOverlay: function(OverlayClass, content, latlng, options) {
            var overlay = content;
            if (!(overlay instanceof OverlayClass)) {
              overlay = new OverlayClass(options).setContent(content);
            }
            if (latlng) {
              overlay.setLatLng(latlng);
            }
            return overlay;
          }
        });
        Layer.include({
          _initOverlay: function(OverlayClass, old, content, options) {
            var overlay = content;
            if (overlay instanceof OverlayClass) {
              setOptions(overlay, options);
              overlay._source = this;
            } else {
              overlay = old && !options ? old : new OverlayClass(options, this);
              overlay.setContent(content);
            }
            return overlay;
          }
        });
        var Popup = DivOverlay.extend({
          // @section
          // @aka Popup options
          options: {
            // @option pane: String = 'popupPane'
            // `Map pane` where the popup will be added.
            pane: "popupPane",
            // @option offset: Point = Point(0, 7)
            // The offset of the popup position.
            offset: [0, 7],
            // @option maxWidth: Number = 300
            // Max width of the popup, in pixels.
            maxWidth: 300,
            // @option minWidth: Number = 50
            // Min width of the popup, in pixels.
            minWidth: 50,
            // @option maxHeight: Number = null
            // If set, creates a scrollable container of the given height
            // inside a popup if its content exceeds it.
            // The scrollable container can be styled using the
            // `leaflet-popup-scrolled` CSS class selector.
            maxHeight: null,
            // @option autoPan: Boolean = true
            // Set it to `false` if you don't want the map to do panning animation
            // to fit the opened popup.
            autoPan: true,
            // @option autoPanPaddingTopLeft: Point = null
            // The margin between the popup and the top left corner of the map
            // view after autopanning was performed.
            autoPanPaddingTopLeft: null,
            // @option autoPanPaddingBottomRight: Point = null
            // The margin between the popup and the bottom right corner of the map
            // view after autopanning was performed.
            autoPanPaddingBottomRight: null,
            // @option autoPanPadding: Point = Point(5, 5)
            // Equivalent of setting both top left and bottom right autopan padding to the same value.
            autoPanPadding: [5, 5],
            // @option keepInView: Boolean = false
            // Set it to `true` if you want to prevent users from panning the popup
            // off of the screen while it is open.
            keepInView: false,
            // @option closeButton: Boolean = true
            // Controls the presence of a close button in the popup.
            closeButton: true,
            // @option autoClose: Boolean = true
            // Set it to `false` if you want to override the default behavior of
            // the popup closing when another popup is opened.
            autoClose: true,
            // @option closeOnEscapeKey: Boolean = true
            // Set it to `false` if you want to override the default behavior of
            // the ESC key for closing of the popup.
            closeOnEscapeKey: true,
            // @option closeOnClick: Boolean = *
            // Set it if you want to override the default behavior of the popup closing when user clicks
            // on the map. Defaults to the map's [`closePopupOnClick`](#map-closepopuponclick) option.
            // @option className: String = ''
            // A custom CSS class name to assign to the popup.
            className: ""
          },
          // @namespace Popup
          // @method openOn(map: Map): this
          // Alternative to `map.openPopup(popup)`.
          // Adds the popup to the map and closes the previous one.
          openOn: function(map) {
            map = arguments.length ? map : this._source._map;
            if (!map.hasLayer(this) && map._popup && map._popup.options.autoClose) {
              map.removeLayer(map._popup);
            }
            map._popup = this;
            return DivOverlay.prototype.openOn.call(this, map);
          },
          onAdd: function(map) {
            DivOverlay.prototype.onAdd.call(this, map);
            map.fire("popupopen", { popup: this });
            if (this._source) {
              this._source.fire("popupopen", { popup: this }, true);
              if (!(this._source instanceof Path)) {
                this._source.on("preclick", stopPropagation);
              }
            }
          },
          onRemove: function(map) {
            DivOverlay.prototype.onRemove.call(this, map);
            map.fire("popupclose", { popup: this });
            if (this._source) {
              this._source.fire("popupclose", { popup: this }, true);
              if (!(this._source instanceof Path)) {
                this._source.off("preclick", stopPropagation);
              }
            }
          },
          getEvents: function() {
            var events = DivOverlay.prototype.getEvents.call(this);
            if (this.options.closeOnClick !== void 0 ? this.options.closeOnClick : this._map.options.closePopupOnClick) {
              events.preclick = this.close;
            }
            if (this.options.keepInView) {
              events.moveend = this._adjustPan;
            }
            return events;
          },
          _initLayout: function() {
            var prefix = "leaflet-popup", container = this._container = create$1(
              "div",
              prefix + " " + (this.options.className || "") + " leaflet-zoom-animated"
            );
            var wrapper = this._wrapper = create$1("div", prefix + "-content-wrapper", container);
            this._contentNode = create$1("div", prefix + "-content", wrapper);
            disableClickPropagation(container);
            disableScrollPropagation(this._contentNode);
            on(container, "contextmenu", stopPropagation);
            this._tipContainer = create$1("div", prefix + "-tip-container", container);
            this._tip = create$1("div", prefix + "-tip", this._tipContainer);
            if (this.options.closeButton) {
              var closeButton = this._closeButton = create$1("a", prefix + "-close-button", container);
              closeButton.setAttribute("role", "button");
              closeButton.setAttribute("aria-label", "Close popup");
              closeButton.href = "#close";
              closeButton.innerHTML = '<span aria-hidden="true">&#215;</span>';
              on(closeButton, "click", function(ev) {
                preventDefault(ev);
                this.close();
              }, this);
            }
          },
          _updateLayout: function() {
            var container = this._contentNode, style2 = container.style;
            style2.width = "";
            style2.whiteSpace = "nowrap";
            var width = container.offsetWidth;
            width = Math.min(width, this.options.maxWidth);
            width = Math.max(width, this.options.minWidth);
            style2.width = width + 1 + "px";
            style2.whiteSpace = "";
            style2.height = "";
            var height = container.offsetHeight, maxHeight = this.options.maxHeight, scrolledClass = "leaflet-popup-scrolled";
            if (maxHeight && height > maxHeight) {
              style2.height = maxHeight + "px";
              addClass(container, scrolledClass);
            } else {
              removeClass(container, scrolledClass);
            }
            this._containerWidth = this._container.offsetWidth;
          },
          _animateZoom: function(e3) {
            var pos = this._map._latLngToNewLayerPoint(this._latlng, e3.zoom, e3.center), anchor = this._getAnchor();
            setPosition(this._container, pos.add(anchor));
          },
          _adjustPan: function() {
            if (!this.options.autoPan) {
              return;
            }
            if (this._map._panAnim) {
              this._map._panAnim.stop();
            }
            if (this._autopanning) {
              this._autopanning = false;
              return;
            }
            var map = this._map, marginBottom = parseInt(getStyle(this._container, "marginBottom"), 10) || 0, containerHeight = this._container.offsetHeight + marginBottom, containerWidth = this._containerWidth, layerPos = new Point(this._containerLeft, -containerHeight - this._containerBottom);
            layerPos._add(getPosition(this._container));
            var containerPos = map.layerPointToContainerPoint(layerPos), padding = toPoint(this.options.autoPanPadding), paddingTL = toPoint(this.options.autoPanPaddingTopLeft || padding), paddingBR = toPoint(this.options.autoPanPaddingBottomRight || padding), size = map.getSize(), dx = 0, dy = 0;
            if (containerPos.x + containerWidth + paddingBR.x > size.x) {
              dx = containerPos.x + containerWidth - size.x + paddingBR.x;
            }
            if (containerPos.x - dx - paddingTL.x < 0) {
              dx = containerPos.x - paddingTL.x;
            }
            if (containerPos.y + containerHeight + paddingBR.y > size.y) {
              dy = containerPos.y + containerHeight - size.y + paddingBR.y;
            }
            if (containerPos.y - dy - paddingTL.y < 0) {
              dy = containerPos.y - paddingTL.y;
            }
            if (dx || dy) {
              if (this.options.keepInView) {
                this._autopanning = true;
              }
              map.fire("autopanstart").panBy([dx, dy]);
            }
          },
          _getAnchor: function() {
            return toPoint(this._source && this._source._getPopupAnchor ? this._source._getPopupAnchor() : [0, 0]);
          }
        });
        var popup = function(options, source) {
          return new Popup(options, source);
        };
        Map2.mergeOptions({
          closePopupOnClick: true
        });
        Map2.include({
          // @method openPopup(popup: Popup): this
          // Opens the specified popup while closing the previously opened (to make sure only one is opened at one time for usability).
          // @alternative
          // @method openPopup(content: String|HTMLElement, latlng: LatLng, options?: Popup options): this
          // Creates a popup with the specified content and options and opens it in the given point on a map.
          openPopup: function(popup2, latlng, options) {
            this._initOverlay(Popup, popup2, latlng, options).openOn(this);
            return this;
          },
          // @method closePopup(popup?: Popup): this
          // Closes the popup previously opened with [openPopup](#map-openpopup) (or the given one).
          closePopup: function(popup2) {
            popup2 = arguments.length ? popup2 : this._popup;
            if (popup2) {
              popup2.close();
            }
            return this;
          }
        });
        Layer.include({
          // @method bindPopup(content: String|HTMLElement|Function|Popup, options?: Popup options): this
          // Binds a popup to the layer with the passed `content` and sets up the
          // necessary event listeners. If a `Function` is passed it will receive
          // the layer as the first argument and should return a `String` or `HTMLElement`.
          bindPopup: function(content, options) {
            this._popup = this._initOverlay(Popup, this._popup, content, options);
            if (!this._popupHandlersAdded) {
              this.on({
                click: this._openPopup,
                keypress: this._onKeyPress,
                remove: this.closePopup,
                move: this._movePopup
              });
              this._popupHandlersAdded = true;
            }
            return this;
          },
          // @method unbindPopup(): this
          // Removes the popup previously bound with `bindPopup`.
          unbindPopup: function() {
            if (this._popup) {
              this.off({
                click: this._openPopup,
                keypress: this._onKeyPress,
                remove: this.closePopup,
                move: this._movePopup
              });
              this._popupHandlersAdded = false;
              this._popup = null;
            }
            return this;
          },
          // @method openPopup(latlng?: LatLng): this
          // Opens the bound popup at the specified `latlng` or at the default popup anchor if no `latlng` is passed.
          openPopup: function(latlng) {
            if (this._popup) {
              if (!(this instanceof FeatureGroup)) {
                this._popup._source = this;
              }
              if (this._popup._prepareOpen(latlng || this._latlng)) {
                this._popup.openOn(this._map);
              }
            }
            return this;
          },
          // @method closePopup(): this
          // Closes the popup bound to this layer if it is open.
          closePopup: function() {
            if (this._popup) {
              this._popup.close();
            }
            return this;
          },
          // @method togglePopup(): this
          // Opens or closes the popup bound to this layer depending on its current state.
          togglePopup: function() {
            if (this._popup) {
              this._popup.toggle(this);
            }
            return this;
          },
          // @method isPopupOpen(): boolean
          // Returns `true` if the popup bound to this layer is currently open.
          isPopupOpen: function() {
            return this._popup ? this._popup.isOpen() : false;
          },
          // @method setPopupContent(content: String|HTMLElement|Popup): this
          // Sets the content of the popup bound to this layer.
          setPopupContent: function(content) {
            if (this._popup) {
              this._popup.setContent(content);
            }
            return this;
          },
          // @method getPopup(): Popup
          // Returns the popup bound to this layer.
          getPopup: function() {
            return this._popup;
          },
          _openPopup: function(e3) {
            if (!this._popup || !this._map) {
              return;
            }
            stop(e3);
            var target = e3.layer || e3.target;
            if (this._popup._source === target && !(target instanceof Path)) {
              if (this._map.hasLayer(this._popup)) {
                this.closePopup();
              } else {
                this.openPopup(e3.latlng);
              }
              return;
            }
            this._popup._source = target;
            this.openPopup(e3.latlng);
          },
          _movePopup: function(e3) {
            this._popup.setLatLng(e3.latlng);
          },
          _onKeyPress: function(e3) {
            if (e3.originalEvent.keyCode === 13) {
              this._openPopup(e3);
            }
          }
        });
        var Tooltip = DivOverlay.extend({
          // @section
          // @aka Tooltip options
          options: {
            // @option pane: String = 'tooltipPane'
            // `Map pane` where the tooltip will be added.
            pane: "tooltipPane",
            // @option offset: Point = Point(0, 0)
            // Optional offset of the tooltip position.
            offset: [0, 0],
            // @option direction: String = 'auto'
            // Direction where to open the tooltip. Possible values are: `right`, `left`,
            // `top`, `bottom`, `center`, `auto`.
            // `auto` will dynamically switch between `right` and `left` according to the tooltip
            // position on the map.
            direction: "auto",
            // @option permanent: Boolean = false
            // Whether to open the tooltip permanently or only on mouseover.
            permanent: false,
            // @option sticky: Boolean = false
            // If true, the tooltip will follow the mouse instead of being fixed at the feature center.
            sticky: false,
            // @option opacity: Number = 0.9
            // Tooltip container opacity.
            opacity: 0.9
          },
          onAdd: function(map) {
            DivOverlay.prototype.onAdd.call(this, map);
            this.setOpacity(this.options.opacity);
            map.fire("tooltipopen", { tooltip: this });
            if (this._source) {
              this.addEventParent(this._source);
              this._source.fire("tooltipopen", { tooltip: this }, true);
            }
          },
          onRemove: function(map) {
            DivOverlay.prototype.onRemove.call(this, map);
            map.fire("tooltipclose", { tooltip: this });
            if (this._source) {
              this.removeEventParent(this._source);
              this._source.fire("tooltipclose", { tooltip: this }, true);
            }
          },
          getEvents: function() {
            var events = DivOverlay.prototype.getEvents.call(this);
            if (!this.options.permanent) {
              events.preclick = this.close;
            }
            return events;
          },
          _initLayout: function() {
            var prefix = "leaflet-tooltip", className = prefix + " " + (this.options.className || "") + " leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide");
            this._contentNode = this._container = create$1("div", className);
            this._container.setAttribute("role", "tooltip");
            this._container.setAttribute("id", "leaflet-tooltip-" + stamp(this));
          },
          _updateLayout: function() {
          },
          _adjustPan: function() {
          },
          _setPosition: function(pos) {
            var subX, subY, map = this._map, container = this._container, centerPoint = map.latLngToContainerPoint(map.getCenter()), tooltipPoint = map.layerPointToContainerPoint(pos), direction = this.options.direction, tooltipWidth = container.offsetWidth, tooltipHeight = container.offsetHeight, offset = toPoint(this.options.offset), anchor = this._getAnchor();
            if (direction === "top") {
              subX = tooltipWidth / 2;
              subY = tooltipHeight;
            } else if (direction === "bottom") {
              subX = tooltipWidth / 2;
              subY = 0;
            } else if (direction === "center") {
              subX = tooltipWidth / 2;
              subY = tooltipHeight / 2;
            } else if (direction === "right") {
              subX = 0;
              subY = tooltipHeight / 2;
            } else if (direction === "left") {
              subX = tooltipWidth;
              subY = tooltipHeight / 2;
            } else if (tooltipPoint.x < centerPoint.x) {
              direction = "right";
              subX = 0;
              subY = tooltipHeight / 2;
            } else {
              direction = "left";
              subX = tooltipWidth + (offset.x + anchor.x) * 2;
              subY = tooltipHeight / 2;
            }
            pos = pos.subtract(toPoint(subX, subY, true)).add(offset).add(anchor);
            removeClass(container, "leaflet-tooltip-right");
            removeClass(container, "leaflet-tooltip-left");
            removeClass(container, "leaflet-tooltip-top");
            removeClass(container, "leaflet-tooltip-bottom");
            addClass(container, "leaflet-tooltip-" + direction);
            setPosition(container, pos);
          },
          _updatePosition: function() {
            var pos = this._map.latLngToLayerPoint(this._latlng);
            this._setPosition(pos);
          },
          setOpacity: function(opacity) {
            this.options.opacity = opacity;
            if (this._container) {
              setOpacity(this._container, opacity);
            }
          },
          _animateZoom: function(e3) {
            var pos = this._map._latLngToNewLayerPoint(this._latlng, e3.zoom, e3.center);
            this._setPosition(pos);
          },
          _getAnchor: function() {
            return toPoint(this._source && this._source._getTooltipAnchor && !this.options.sticky ? this._source._getTooltipAnchor() : [0, 0]);
          }
        });
        var tooltip = function(options, source) {
          return new Tooltip(options, source);
        };
        Map2.include({
          // @method openTooltip(tooltip: Tooltip): this
          // Opens the specified tooltip.
          // @alternative
          // @method openTooltip(content: String|HTMLElement, latlng: LatLng, options?: Tooltip options): this
          // Creates a tooltip with the specified content and options and open it.
          openTooltip: function(tooltip2, latlng, options) {
            this._initOverlay(Tooltip, tooltip2, latlng, options).openOn(this);
            return this;
          },
          // @method closeTooltip(tooltip: Tooltip): this
          // Closes the tooltip given as parameter.
          closeTooltip: function(tooltip2) {
            tooltip2.close();
            return this;
          }
        });
        Layer.include({
          // @method bindTooltip(content: String|HTMLElement|Function|Tooltip, options?: Tooltip options): this
          // Binds a tooltip to the layer with the passed `content` and sets up the
          // necessary event listeners. If a `Function` is passed it will receive
          // the layer as the first argument and should return a `String` or `HTMLElement`.
          bindTooltip: function(content, options) {
            if (this._tooltip && this.isTooltipOpen()) {
              this.unbindTooltip();
            }
            this._tooltip = this._initOverlay(Tooltip, this._tooltip, content, options);
            this._initTooltipInteractions();
            if (this._tooltip.options.permanent && this._map && this._map.hasLayer(this)) {
              this.openTooltip();
            }
            return this;
          },
          // @method unbindTooltip(): this
          // Removes the tooltip previously bound with `bindTooltip`.
          unbindTooltip: function() {
            if (this._tooltip) {
              this._initTooltipInteractions(true);
              this.closeTooltip();
              this._tooltip = null;
            }
            return this;
          },
          _initTooltipInteractions: function(remove2) {
            if (!remove2 && this._tooltipHandlersAdded) {
              return;
            }
            var onOff = remove2 ? "off" : "on", events = {
              remove: this.closeTooltip,
              move: this._moveTooltip
            };
            if (!this._tooltip.options.permanent) {
              events.mouseover = this._openTooltip;
              events.mouseout = this.closeTooltip;
              events.click = this._openTooltip;
              if (this._map) {
                this._addFocusListeners();
              } else {
                events.add = this._addFocusListeners;
              }
            } else {
              events.add = this._openTooltip;
            }
            if (this._tooltip.options.sticky) {
              events.mousemove = this._moveTooltip;
            }
            this[onOff](events);
            this._tooltipHandlersAdded = !remove2;
          },
          // @method openTooltip(latlng?: LatLng): this
          // Opens the bound tooltip at the specified `latlng` or at the default tooltip anchor if no `latlng` is passed.
          openTooltip: function(latlng) {
            if (this._tooltip) {
              if (!(this instanceof FeatureGroup)) {
                this._tooltip._source = this;
              }
              if (this._tooltip._prepareOpen(latlng)) {
                this._tooltip.openOn(this._map);
                if (this.getElement) {
                  this._setAriaDescribedByOnLayer(this);
                } else if (this.eachLayer) {
                  this.eachLayer(this._setAriaDescribedByOnLayer, this);
                }
              }
            }
            return this;
          },
          // @method closeTooltip(): this
          // Closes the tooltip bound to this layer if it is open.
          closeTooltip: function() {
            if (this._tooltip) {
              return this._tooltip.close();
            }
          },
          // @method toggleTooltip(): this
          // Opens or closes the tooltip bound to this layer depending on its current state.
          toggleTooltip: function() {
            if (this._tooltip) {
              this._tooltip.toggle(this);
            }
            return this;
          },
          // @method isTooltipOpen(): boolean
          // Returns `true` if the tooltip bound to this layer is currently open.
          isTooltipOpen: function() {
            return this._tooltip.isOpen();
          },
          // @method setTooltipContent(content: String|HTMLElement|Tooltip): this
          // Sets the content of the tooltip bound to this layer.
          setTooltipContent: function(content) {
            if (this._tooltip) {
              this._tooltip.setContent(content);
            }
            return this;
          },
          // @method getTooltip(): Tooltip
          // Returns the tooltip bound to this layer.
          getTooltip: function() {
            return this._tooltip;
          },
          _addFocusListeners: function() {
            if (this.getElement) {
              this._addFocusListenersOnLayer(this);
            } else if (this.eachLayer) {
              this.eachLayer(this._addFocusListenersOnLayer, this);
            }
          },
          _addFocusListenersOnLayer: function(layer) {
            var el = typeof layer.getElement === "function" && layer.getElement();
            if (el) {
              on(el, "focus", function() {
                this._tooltip._source = layer;
                this.openTooltip();
              }, this);
              on(el, "blur", this.closeTooltip, this);
            }
          },
          _setAriaDescribedByOnLayer: function(layer) {
            var el = typeof layer.getElement === "function" && layer.getElement();
            if (el) {
              el.setAttribute("aria-describedby", this._tooltip._container.id);
            }
          },
          _openTooltip: function(e3) {
            if (!this._tooltip || !this._map) {
              return;
            }
            if (this._map.dragging && this._map.dragging.moving() && !this._openOnceFlag) {
              this._openOnceFlag = true;
              var that = this;
              this._map.once("moveend", function() {
                that._openOnceFlag = false;
                that._openTooltip(e3);
              });
              return;
            }
            this._tooltip._source = e3.layer || e3.target;
            this.openTooltip(this._tooltip.options.sticky ? e3.latlng : void 0);
          },
          _moveTooltip: function(e3) {
            var latlng = e3.latlng, containerPoint, layerPoint;
            if (this._tooltip.options.sticky && e3.originalEvent) {
              containerPoint = this._map.mouseEventToContainerPoint(e3.originalEvent);
              layerPoint = this._map.containerPointToLayerPoint(containerPoint);
              latlng = this._map.layerPointToLatLng(layerPoint);
            }
            this._tooltip.setLatLng(latlng);
          }
        });
        var DivIcon = Icon.extend({
          options: {
            // @section
            // @aka DivIcon options
            iconSize: [12, 12],
            // also can be set through CSS
            // iconAnchor: (Point),
            // popupAnchor: (Point),
            // @option html: String|HTMLElement = ''
            // Custom HTML code to put inside the div element, empty by default. Alternatively,
            // an instance of `HTMLElement`.
            html: false,
            // @option bgPos: Point = [0, 0]
            // Optional relative position of the background, in pixels
            bgPos: null,
            className: "leaflet-div-icon"
          },
          createIcon: function(oldIcon) {
            var div = oldIcon && oldIcon.tagName === "DIV" ? oldIcon : document.createElement("div"), options = this.options;
            if (options.html instanceof Element) {
              empty(div);
              div.appendChild(options.html);
            } else {
              div.innerHTML = options.html !== false ? options.html : "";
            }
            if (options.bgPos) {
              var bgPos = toPoint(options.bgPos);
              div.style.backgroundPosition = -bgPos.x + "px " + -bgPos.y + "px";
            }
            this._setIconStyles(div, "icon");
            return div;
          },
          createShadow: function() {
            return null;
          }
        });
        function divIcon(options) {
          return new DivIcon(options);
        }
        Icon.Default = IconDefault;
        var GridLayer = Layer.extend({
          // @section
          // @aka GridLayer options
          options: {
            // @option tileSize: Number|Point = 256
            // Width and height of tiles in the grid. Use a number if width and height are equal, or `L.point(width, height)` otherwise.
            tileSize: 256,
            // @option opacity: Number = 1.0
            // Opacity of the tiles. Can be used in the `createTile()` function.
            opacity: 1,
            // @option updateWhenIdle: Boolean = (depends)
            // Load new tiles only when panning ends.
            // `true` by default on mobile browsers, in order to avoid too many requests and keep smooth navigation.
            // `false` otherwise in order to display new tiles _during_ panning, since it is easy to pan outside the
            // [`keepBuffer`](#gridlayer-keepbuffer) option in desktop browsers.
            updateWhenIdle: Browser.mobile,
            // @option updateWhenZooming: Boolean = true
            // By default, a smooth zoom animation (during a [touch zoom](#map-touchzoom) or a [`flyTo()`](#map-flyto)) will update grid layers every integer zoom level. Setting this option to `false` will update the grid layer only when the smooth animation ends.
            updateWhenZooming: true,
            // @option updateInterval: Number = 200
            // Tiles will not update more than once every `updateInterval` milliseconds when panning.
            updateInterval: 200,
            // @option zIndex: Number = 1
            // The explicit zIndex of the tile layer.
            zIndex: 1,
            // @option bounds: LatLngBounds = undefined
            // If set, tiles will only be loaded inside the set `LatLngBounds`.
            bounds: null,
            // @option minZoom: Number = 0
            // The minimum zoom level down to which this layer will be displayed (inclusive).
            minZoom: 0,
            // @option maxZoom: Number = undefined
            // The maximum zoom level up to which this layer will be displayed (inclusive).
            maxZoom: void 0,
            // @option maxNativeZoom: Number = undefined
            // Maximum zoom number the tile source has available. If it is specified,
            // the tiles on all zoom levels higher than `maxNativeZoom` will be loaded
            // from `maxNativeZoom` level and auto-scaled.
            maxNativeZoom: void 0,
            // @option minNativeZoom: Number = undefined
            // Minimum zoom number the tile source has available. If it is specified,
            // the tiles on all zoom levels lower than `minNativeZoom` will be loaded
            // from `minNativeZoom` level and auto-scaled.
            minNativeZoom: void 0,
            // @option noWrap: Boolean = false
            // Whether the layer is wrapped around the antimeridian. If `true`, the
            // GridLayer will only be displayed once at low zoom levels. Has no
            // effect when the [map CRS](#map-crs) doesn't wrap around. Can be used
            // in combination with [`bounds`](#gridlayer-bounds) to prevent requesting
            // tiles outside the CRS limits.
            noWrap: false,
            // @option pane: String = 'tilePane'
            // `Map pane` where the grid layer will be added.
            pane: "tilePane",
            // @option className: String = ''
            // A custom class name to assign to the tile layer. Empty by default.
            className: "",
            // @option keepBuffer: Number = 2
            // When panning the map, keep this many rows and columns of tiles before unloading them.
            keepBuffer: 2
          },
          initialize: function(options) {
            setOptions(this, options);
          },
          onAdd: function() {
            this._initContainer();
            this._levels = {};
            this._tiles = {};
            this._resetView();
          },
          beforeAdd: function(map) {
            map._addZoomLimit(this);
          },
          onRemove: function(map) {
            this._removeAllTiles();
            remove(this._container);
            map._removeZoomLimit(this);
            this._container = null;
            this._tileZoom = void 0;
          },
          // @method bringToFront: this
          // Brings the tile layer to the top of all tile layers.
          bringToFront: function() {
            if (this._map) {
              toFront(this._container);
              this._setAutoZIndex(Math.max);
            }
            return this;
          },
          // @method bringToBack: this
          // Brings the tile layer to the bottom of all tile layers.
          bringToBack: function() {
            if (this._map) {
              toBack(this._container);
              this._setAutoZIndex(Math.min);
            }
            return this;
          },
          // @method getContainer: HTMLElement
          // Returns the HTML element that contains the tiles for this layer.
          getContainer: function() {
            return this._container;
          },
          // @method setOpacity(opacity: Number): this
          // Changes the [opacity](#gridlayer-opacity) of the grid layer.
          setOpacity: function(opacity) {
            this.options.opacity = opacity;
            this._updateOpacity();
            return this;
          },
          // @method setZIndex(zIndex: Number): this
          // Changes the [zIndex](#gridlayer-zindex) of the grid layer.
          setZIndex: function(zIndex) {
            this.options.zIndex = zIndex;
            this._updateZIndex();
            return this;
          },
          // @method isLoading: Boolean
          // Returns `true` if any tile in the grid layer has not finished loading.
          isLoading: function() {
            return this._loading;
          },
          // @method redraw: this
          // Causes the layer to clear all the tiles and request them again.
          redraw: function() {
            if (this._map) {
              this._removeAllTiles();
              var tileZoom = this._clampZoom(this._map.getZoom());
              if (tileZoom !== this._tileZoom) {
                this._tileZoom = tileZoom;
                this._updateLevels();
              }
              this._update();
            }
            return this;
          },
          getEvents: function() {
            var events = {
              viewprereset: this._invalidateAll,
              viewreset: this._resetView,
              zoom: this._resetView,
              moveend: this._onMoveEnd
            };
            if (!this.options.updateWhenIdle) {
              if (!this._onMove) {
                this._onMove = throttle(this._onMoveEnd, this.options.updateInterval, this);
              }
              events.move = this._onMove;
            }
            if (this._zoomAnimated) {
              events.zoomanim = this._animateZoom;
            }
            return events;
          },
          // @section Extension methods
          // Layers extending `GridLayer` shall reimplement the following method.
          // @method createTile(coords: Object, done?: Function): HTMLElement
          // Called only internally, must be overridden by classes extending `GridLayer`.
          // Returns the `HTMLElement` corresponding to the given `coords`. If the `done` callback
          // is specified, it must be called when the tile has finished loading and drawing.
          createTile: function() {
            return document.createElement("div");
          },
          // @section
          // @method getTileSize: Point
          // Normalizes the [tileSize option](#gridlayer-tilesize) into a point. Used by the `createTile()` method.
          getTileSize: function() {
            var s3 = this.options.tileSize;
            return s3 instanceof Point ? s3 : new Point(s3, s3);
          },
          _updateZIndex: function() {
            if (this._container && this.options.zIndex !== void 0 && this.options.zIndex !== null) {
              this._container.style.zIndex = this.options.zIndex;
            }
          },
          _setAutoZIndex: function(compare) {
            var layers2 = this.getPane().children, edgeZIndex = -compare(-Infinity, Infinity);
            for (var i4 = 0, len = layers2.length, zIndex; i4 < len; i4++) {
              zIndex = layers2[i4].style.zIndex;
              if (layers2[i4] !== this._container && zIndex) {
                edgeZIndex = compare(edgeZIndex, +zIndex);
              }
            }
            if (isFinite(edgeZIndex)) {
              this.options.zIndex = edgeZIndex + compare(-1, 1);
              this._updateZIndex();
            }
          },
          _updateOpacity: function() {
            if (!this._map) {
              return;
            }
            if (Browser.ielt9) {
              return;
            }
            setOpacity(this._container, this.options.opacity);
            var now = +/* @__PURE__ */ new Date(), nextFrame = false, willPrune = false;
            for (var key in this._tiles) {
              var tile = this._tiles[key];
              if (!tile.current || !tile.loaded) {
                continue;
              }
              var fade = Math.min(1, (now - tile.loaded) / 200);
              setOpacity(tile.el, fade);
              if (fade < 1) {
                nextFrame = true;
              } else {
                if (tile.active) {
                  willPrune = true;
                } else {
                  this._onOpaqueTile(tile);
                }
                tile.active = true;
              }
            }
            if (willPrune && !this._noPrune) {
              this._pruneTiles();
            }
            if (nextFrame) {
              cancelAnimFrame(this._fadeFrame);
              this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
            }
          },
          _onOpaqueTile: falseFn,
          _initContainer: function() {
            if (this._container) {
              return;
            }
            this._container = create$1("div", "leaflet-layer " + (this.options.className || ""));
            this._updateZIndex();
            if (this.options.opacity < 1) {
              this._updateOpacity();
            }
            this.getPane().appendChild(this._container);
          },
          _updateLevels: function() {
            var zoom2 = this._tileZoom, maxZoom = this.options.maxZoom;
            if (zoom2 === void 0) {
              return void 0;
            }
            for (var z3 in this._levels) {
              z3 = Number(z3);
              if (this._levels[z3].el.children.length || z3 === zoom2) {
                this._levels[z3].el.style.zIndex = maxZoom - Math.abs(zoom2 - z3);
                this._onUpdateLevel(z3);
              } else {
                remove(this._levels[z3].el);
                this._removeTilesAtZoom(z3);
                this._onRemoveLevel(z3);
                delete this._levels[z3];
              }
            }
            var level = this._levels[zoom2], map = this._map;
            if (!level) {
              level = this._levels[zoom2] = {};
              level.el = create$1("div", "leaflet-tile-container leaflet-zoom-animated", this._container);
              level.el.style.zIndex = maxZoom;
              level.origin = map.project(map.unproject(map.getPixelOrigin()), zoom2).round();
              level.zoom = zoom2;
              this._setZoomTransform(level, map.getCenter(), map.getZoom());
              falseFn(level.el.offsetWidth);
              this._onCreateLevel(level);
            }
            this._level = level;
            return level;
          },
          _onUpdateLevel: falseFn,
          _onRemoveLevel: falseFn,
          _onCreateLevel: falseFn,
          _pruneTiles: function() {
            if (!this._map) {
              return;
            }
            var key, tile;
            var zoom2 = this._map.getZoom();
            if (zoom2 > this.options.maxZoom || zoom2 < this.options.minZoom) {
              this._removeAllTiles();
              return;
            }
            for (key in this._tiles) {
              tile = this._tiles[key];
              tile.retain = tile.current;
            }
            for (key in this._tiles) {
              tile = this._tiles[key];
              if (tile.current && !tile.active) {
                var coords = tile.coords;
                if (!this._retainParent(coords.x, coords.y, coords.z, coords.z - 5)) {
                  this._retainChildren(coords.x, coords.y, coords.z, coords.z + 2);
                }
              }
            }
            for (key in this._tiles) {
              if (!this._tiles[key].retain) {
                this._removeTile(key);
              }
            }
          },
          _removeTilesAtZoom: function(zoom2) {
            for (var key in this._tiles) {
              if (this._tiles[key].coords.z !== zoom2) {
                continue;
              }
              this._removeTile(key);
            }
          },
          _removeAllTiles: function() {
            for (var key in this._tiles) {
              this._removeTile(key);
            }
          },
          _invalidateAll: function() {
            for (var z3 in this._levels) {
              remove(this._levels[z3].el);
              this._onRemoveLevel(Number(z3));
              delete this._levels[z3];
            }
            this._removeAllTiles();
            this._tileZoom = void 0;
          },
          _retainParent: function(x2, y3, z3, minZoom) {
            var x22 = Math.floor(x2 / 2), y22 = Math.floor(y3 / 2), z22 = z3 - 1, coords2 = new Point(+x22, +y22);
            coords2.z = +z22;
            var key = this._tileCoordsToKey(coords2), tile = this._tiles[key];
            if (tile && tile.active) {
              tile.retain = true;
              return true;
            } else if (tile && tile.loaded) {
              tile.retain = true;
            }
            if (z22 > minZoom) {
              return this._retainParent(x22, y22, z22, minZoom);
            }
            return false;
          },
          _retainChildren: function(x2, y3, z3, maxZoom) {
            for (var i4 = 2 * x2; i4 < 2 * x2 + 2; i4++) {
              for (var j3 = 2 * y3; j3 < 2 * y3 + 2; j3++) {
                var coords = new Point(i4, j3);
                coords.z = z3 + 1;
                var key = this._tileCoordsToKey(coords), tile = this._tiles[key];
                if (tile && tile.active) {
                  tile.retain = true;
                  continue;
                } else if (tile && tile.loaded) {
                  tile.retain = true;
                }
                if (z3 + 1 < maxZoom) {
                  this._retainChildren(i4, j3, z3 + 1, maxZoom);
                }
              }
            }
          },
          _resetView: function(e3) {
            var animating = e3 && (e3.pinch || e3.flyTo);
            this._setView(this._map.getCenter(), this._map.getZoom(), animating, animating);
          },
          _animateZoom: function(e3) {
            this._setView(e3.center, e3.zoom, true, e3.noUpdate);
          },
          _clampZoom: function(zoom2) {
            var options = this.options;
            if (void 0 !== options.minNativeZoom && zoom2 < options.minNativeZoom) {
              return options.minNativeZoom;
            }
            if (void 0 !== options.maxNativeZoom && options.maxNativeZoom < zoom2) {
              return options.maxNativeZoom;
            }
            return zoom2;
          },
          _setView: function(center, zoom2, noPrune, noUpdate) {
            var tileZoom = Math.round(zoom2);
            if (this.options.maxZoom !== void 0 && tileZoom > this.options.maxZoom || this.options.minZoom !== void 0 && tileZoom < this.options.minZoom) {
              tileZoom = void 0;
            } else {
              tileZoom = this._clampZoom(tileZoom);
            }
            var tileZoomChanged = this.options.updateWhenZooming && tileZoom !== this._tileZoom;
            if (!noUpdate || tileZoomChanged) {
              this._tileZoom = tileZoom;
              if (this._abortLoading) {
                this._abortLoading();
              }
              this._updateLevels();
              this._resetGrid();
              if (tileZoom !== void 0) {
                this._update(center);
              }
              if (!noPrune) {
                this._pruneTiles();
              }
              this._noPrune = !!noPrune;
            }
            this._setZoomTransforms(center, zoom2);
          },
          _setZoomTransforms: function(center, zoom2) {
            for (var i4 in this._levels) {
              this._setZoomTransform(this._levels[i4], center, zoom2);
            }
          },
          _setZoomTransform: function(level, center, zoom2) {
            var scale2 = this._map.getZoomScale(zoom2, level.zoom), translate = level.origin.multiplyBy(scale2).subtract(this._map._getNewPixelOrigin(center, zoom2)).round();
            if (Browser.any3d) {
              setTransform(level.el, translate, scale2);
            } else {
              setPosition(level.el, translate);
            }
          },
          _resetGrid: function() {
            var map = this._map, crs = map.options.crs, tileSize = this._tileSize = this.getTileSize(), tileZoom = this._tileZoom;
            var bounds = this._map.getPixelWorldBounds(this._tileZoom);
            if (bounds) {
              this._globalTileRange = this._pxBoundsToTileRange(bounds);
            }
            this._wrapX = crs.wrapLng && !this.options.noWrap && [
              Math.floor(map.project([0, crs.wrapLng[0]], tileZoom).x / tileSize.x),
              Math.ceil(map.project([0, crs.wrapLng[1]], tileZoom).x / tileSize.y)
            ];
            this._wrapY = crs.wrapLat && !this.options.noWrap && [
              Math.floor(map.project([crs.wrapLat[0], 0], tileZoom).y / tileSize.x),
              Math.ceil(map.project([crs.wrapLat[1], 0], tileZoom).y / tileSize.y)
            ];
          },
          _onMoveEnd: function() {
            if (!this._map || this._map._animatingZoom) {
              return;
            }
            this._update();
          },
          _getTiledPixelBounds: function(center) {
            var map = this._map, mapZoom = map._animatingZoom ? Math.max(map._animateToZoom, map.getZoom()) : map.getZoom(), scale2 = map.getZoomScale(mapZoom, this._tileZoom), pixelCenter = map.project(center, this._tileZoom).floor(), halfSize = map.getSize().divideBy(scale2 * 2);
            return new Bounds(pixelCenter.subtract(halfSize), pixelCenter.add(halfSize));
          },
          // Private method to load tiles in the grid's active zoom level according to map bounds
          _update: function(center) {
            var map = this._map;
            if (!map) {
              return;
            }
            var zoom2 = this._clampZoom(map.getZoom());
            if (center === void 0) {
              center = map.getCenter();
            }
            if (this._tileZoom === void 0) {
              return;
            }
            var pixelBounds = this._getTiledPixelBounds(center), tileRange = this._pxBoundsToTileRange(pixelBounds), tileCenter = tileRange.getCenter(), queue = [], margin = this.options.keepBuffer, noPruneRange = new Bounds(
              tileRange.getBottomLeft().subtract([margin, -margin]),
              tileRange.getTopRight().add([margin, -margin])
            );
            if (!(isFinite(tileRange.min.x) && isFinite(tileRange.min.y) && isFinite(tileRange.max.x) && isFinite(tileRange.max.y))) {
              throw new Error("Attempted to load an infinite number of tiles");
            }
            for (var key in this._tiles) {
              var c3 = this._tiles[key].coords;
              if (c3.z !== this._tileZoom || !noPruneRange.contains(new Point(c3.x, c3.y))) {
                this._tiles[key].current = false;
              }
            }
            if (Math.abs(zoom2 - this._tileZoom) > 1) {
              this._setView(center, zoom2);
              return;
            }
            for (var j3 = tileRange.min.y; j3 <= tileRange.max.y; j3++) {
              for (var i4 = tileRange.min.x; i4 <= tileRange.max.x; i4++) {
                var coords = new Point(i4, j3);
                coords.z = this._tileZoom;
                if (!this._isValidTile(coords)) {
                  continue;
                }
                var tile = this._tiles[this._tileCoordsToKey(coords)];
                if (tile) {
                  tile.current = true;
                } else {
                  queue.push(coords);
                }
              }
            }
            queue.sort(function(a3, b2) {
              return a3.distanceTo(tileCenter) - b2.distanceTo(tileCenter);
            });
            if (queue.length !== 0) {
              if (!this._loading) {
                this._loading = true;
                this.fire("loading");
              }
              var fragment = document.createDocumentFragment();
              for (i4 = 0; i4 < queue.length; i4++) {
                this._addTile(queue[i4], fragment);
              }
              this._level.el.appendChild(fragment);
            }
          },
          _isValidTile: function(coords) {
            var crs = this._map.options.crs;
            if (!crs.infinite) {
              var bounds = this._globalTileRange;
              if (!crs.wrapLng && (coords.x < bounds.min.x || coords.x > bounds.max.x) || !crs.wrapLat && (coords.y < bounds.min.y || coords.y > bounds.max.y)) {
                return false;
              }
            }
            if (!this.options.bounds) {
              return true;
            }
            var tileBounds = this._tileCoordsToBounds(coords);
            return toLatLngBounds(this.options.bounds).overlaps(tileBounds);
          },
          _keyToBounds: function(key) {
            return this._tileCoordsToBounds(this._keyToTileCoords(key));
          },
          _tileCoordsToNwSe: function(coords) {
            var map = this._map, tileSize = this.getTileSize(), nwPoint = coords.scaleBy(tileSize), sePoint = nwPoint.add(tileSize), nw = map.unproject(nwPoint, coords.z), se = map.unproject(sePoint, coords.z);
            return [nw, se];
          },
          // converts tile coordinates to its geographical bounds
          _tileCoordsToBounds: function(coords) {
            var bp = this._tileCoordsToNwSe(coords), bounds = new LatLngBounds(bp[0], bp[1]);
            if (!this.options.noWrap) {
              bounds = this._map.wrapLatLngBounds(bounds);
            }
            return bounds;
          },
          // converts tile coordinates to key for the tile cache
          _tileCoordsToKey: function(coords) {
            return coords.x + ":" + coords.y + ":" + coords.z;
          },
          // converts tile cache key to coordinates
          _keyToTileCoords: function(key) {
            var k3 = key.split(":"), coords = new Point(+k3[0], +k3[1]);
            coords.z = +k3[2];
            return coords;
          },
          _removeTile: function(key) {
            var tile = this._tiles[key];
            if (!tile) {
              return;
            }
            remove(tile.el);
            delete this._tiles[key];
            this.fire("tileunload", {
              tile: tile.el,
              coords: this._keyToTileCoords(key)
            });
          },
          _initTile: function(tile) {
            addClass(tile, "leaflet-tile");
            var tileSize = this.getTileSize();
            tile.style.width = tileSize.x + "px";
            tile.style.height = tileSize.y + "px";
            tile.onselectstart = falseFn;
            tile.onmousemove = falseFn;
            if (Browser.ielt9 && this.options.opacity < 1) {
              setOpacity(tile, this.options.opacity);
            }
          },
          _addTile: function(coords, container) {
            var tilePos = this._getTilePos(coords), key = this._tileCoordsToKey(coords);
            var tile = this.createTile(this._wrapCoords(coords), bind(this._tileReady, this, coords));
            this._initTile(tile);
            if (this.createTile.length < 2) {
              requestAnimFrame(bind(this._tileReady, this, coords, null, tile));
            }
            setPosition(tile, tilePos);
            this._tiles[key] = {
              el: tile,
              coords,
              current: true
            };
            container.appendChild(tile);
            this.fire("tileloadstart", {
              tile,
              coords
            });
          },
          _tileReady: function(coords, err, tile) {
            if (err) {
              this.fire("tileerror", {
                error: err,
                tile,
                coords
              });
            }
            var key = this._tileCoordsToKey(coords);
            tile = this._tiles[key];
            if (!tile) {
              return;
            }
            tile.loaded = +/* @__PURE__ */ new Date();
            if (this._map._fadeAnimated) {
              setOpacity(tile.el, 0);
              cancelAnimFrame(this._fadeFrame);
              this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
            } else {
              tile.active = true;
              this._pruneTiles();
            }
            if (!err) {
              addClass(tile.el, "leaflet-tile-loaded");
              this.fire("tileload", {
                tile: tile.el,
                coords
              });
            }
            if (this._noTilesToLoad()) {
              this._loading = false;
              this.fire("load");
              if (Browser.ielt9 || !this._map._fadeAnimated) {
                requestAnimFrame(this._pruneTiles, this);
              } else {
                setTimeout(bind(this._pruneTiles, this), 250);
              }
            }
          },
          _getTilePos: function(coords) {
            return coords.scaleBy(this.getTileSize()).subtract(this._level.origin);
          },
          _wrapCoords: function(coords) {
            var newCoords = new Point(
              this._wrapX ? wrapNum(coords.x, this._wrapX) : coords.x,
              this._wrapY ? wrapNum(coords.y, this._wrapY) : coords.y
            );
            newCoords.z = coords.z;
            return newCoords;
          },
          _pxBoundsToTileRange: function(bounds) {
            var tileSize = this.getTileSize();
            return new Bounds(
              bounds.min.unscaleBy(tileSize).floor(),
              bounds.max.unscaleBy(tileSize).ceil().subtract([1, 1])
            );
          },
          _noTilesToLoad: function() {
            for (var key in this._tiles) {
              if (!this._tiles[key].loaded) {
                return false;
              }
            }
            return true;
          }
        });
        function gridLayer(options) {
          return new GridLayer(options);
        }
        var TileLayer = GridLayer.extend({
          // @section
          // @aka TileLayer options
          options: {
            // @option minZoom: Number = 0
            // The minimum zoom level down to which this layer will be displayed (inclusive).
            minZoom: 0,
            // @option maxZoom: Number = 18
            // The maximum zoom level up to which this layer will be displayed (inclusive).
            maxZoom: 18,
            // @option subdomains: String|String[] = 'abc'
            // Subdomains of the tile service. Can be passed in the form of one string (where each letter is a subdomain name) or an array of strings.
            subdomains: "abc",
            // @option errorTileUrl: String = ''
            // URL to the tile image to show in place of the tile that failed to load.
            errorTileUrl: "",
            // @option zoomOffset: Number = 0
            // The zoom number used in tile URLs will be offset with this value.
            zoomOffset: 0,
            // @option tms: Boolean = false
            // If `true`, inverses Y axis numbering for tiles (turn this on for [TMS](https://en.wikipedia.org/wiki/Tile_Map_Service) services).
            tms: false,
            // @option zoomReverse: Boolean = false
            // If set to true, the zoom number used in tile URLs will be reversed (`maxZoom - zoom` instead of `zoom`)
            zoomReverse: false,
            // @option detectRetina: Boolean = false
            // If `true` and user is on a retina display, it will request four tiles of half the specified size and a bigger zoom level in place of one to utilize the high resolution.
            detectRetina: false,
            // @option crossOrigin: Boolean|String = false
            // Whether the crossOrigin attribute will be added to the tiles.
            // If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
            // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
            crossOrigin: false,
            // @option referrerPolicy: Boolean|String = false
            // Whether the referrerPolicy attribute will be added to the tiles.
            // If a String is provided, all tiles will have their referrerPolicy attribute set to the String provided.
            // This may be needed if your map's rendering context has a strict default but your tile provider expects a valid referrer
            // (e.g. to validate an API token).
            // Refer to [HTMLImageElement.referrerPolicy](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/referrerPolicy) for valid String values.
            referrerPolicy: false
          },
          initialize: function(url, options) {
            this._url = url;
            options = setOptions(this, options);
            if (options.detectRetina && Browser.retina && options.maxZoom > 0) {
              options.tileSize = Math.floor(options.tileSize / 2);
              if (!options.zoomReverse) {
                options.zoomOffset++;
                options.maxZoom = Math.max(options.minZoom, options.maxZoom - 1);
              } else {
                options.zoomOffset--;
                options.minZoom = Math.min(options.maxZoom, options.minZoom + 1);
              }
              options.minZoom = Math.max(0, options.minZoom);
            } else if (!options.zoomReverse) {
              options.maxZoom = Math.max(options.minZoom, options.maxZoom);
            } else {
              options.minZoom = Math.min(options.maxZoom, options.minZoom);
            }
            if (typeof options.subdomains === "string") {
              options.subdomains = options.subdomains.split("");
            }
            this.on("tileunload", this._onTileRemove);
          },
          // @method setUrl(url: String, noRedraw?: Boolean): this
          // Updates the layer's URL template and redraws it (unless `noRedraw` is set to `true`).
          // If the URL does not change, the layer will not be redrawn unless
          // the noRedraw parameter is set to false.
          setUrl: function(url, noRedraw) {
            if (this._url === url && noRedraw === void 0) {
              noRedraw = true;
            }
            this._url = url;
            if (!noRedraw) {
              this.redraw();
            }
            return this;
          },
          // @method createTile(coords: Object, done?: Function): HTMLElement
          // Called only internally, overrides GridLayer's [`createTile()`](#gridlayer-createtile)
          // to return an `<img>` HTML element with the appropriate image URL given `coords`. The `done`
          // callback is called when the tile has been loaded.
          createTile: function(coords, done) {
            var tile = document.createElement("img");
            on(tile, "load", bind(this._tileOnLoad, this, done, tile));
            on(tile, "error", bind(this._tileOnError, this, done, tile));
            if (this.options.crossOrigin || this.options.crossOrigin === "") {
              tile.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
            }
            if (typeof this.options.referrerPolicy === "string") {
              tile.referrerPolicy = this.options.referrerPolicy;
            }
            tile.alt = "";
            tile.src = this.getTileUrl(coords);
            return tile;
          },
          // @section Extension methods
          // @uninheritable
          // Layers extending `TileLayer` might reimplement the following method.
          // @method getTileUrl(coords: Object): String
          // Called only internally, returns the URL for a tile given its coordinates.
          // Classes extending `TileLayer` can override this function to provide custom tile URL naming schemes.
          getTileUrl: function(coords) {
            var data = {
              r: Browser.retina ? "@2x" : "",
              s: this._getSubdomain(coords),
              x: coords.x,
              y: coords.y,
              z: this._getZoomForUrl()
            };
            if (this._map && !this._map.options.crs.infinite) {
              var invertedY = this._globalTileRange.max.y - coords.y;
              if (this.options.tms) {
                data["y"] = invertedY;
              }
              data["-y"] = invertedY;
            }
            return template(this._url, extend(data, this.options));
          },
          _tileOnLoad: function(done, tile) {
            if (Browser.ielt9) {
              setTimeout(bind(done, this, null, tile), 0);
            } else {
              done(null, tile);
            }
          },
          _tileOnError: function(done, tile, e3) {
            var errorUrl = this.options.errorTileUrl;
            if (errorUrl && tile.getAttribute("src") !== errorUrl) {
              tile.src = errorUrl;
            }
            done(e3, tile);
          },
          _onTileRemove: function(e3) {
            e3.tile.onload = null;
          },
          _getZoomForUrl: function() {
            var zoom2 = this._tileZoom, maxZoom = this.options.maxZoom, zoomReverse = this.options.zoomReverse, zoomOffset = this.options.zoomOffset;
            if (zoomReverse) {
              zoom2 = maxZoom - zoom2;
            }
            return zoom2 + zoomOffset;
          },
          _getSubdomain: function(tilePoint) {
            var index2 = Math.abs(tilePoint.x + tilePoint.y) % this.options.subdomains.length;
            return this.options.subdomains[index2];
          },
          // stops loading all tiles in the background layer
          _abortLoading: function() {
            var i4, tile;
            for (i4 in this._tiles) {
              if (this._tiles[i4].coords.z !== this._tileZoom) {
                tile = this._tiles[i4].el;
                tile.onload = falseFn;
                tile.onerror = falseFn;
                if (!tile.complete) {
                  tile.src = emptyImageUrl;
                  var coords = this._tiles[i4].coords;
                  remove(tile);
                  delete this._tiles[i4];
                  this.fire("tileabort", {
                    tile,
                    coords
                  });
                }
              }
            }
          },
          _removeTile: function(key) {
            var tile = this._tiles[key];
            if (!tile) {
              return;
            }
            tile.el.setAttribute("src", emptyImageUrl);
            return GridLayer.prototype._removeTile.call(this, key);
          },
          _tileReady: function(coords, err, tile) {
            if (!this._map || tile && tile.getAttribute("src") === emptyImageUrl) {
              return;
            }
            return GridLayer.prototype._tileReady.call(this, coords, err, tile);
          }
        });
        function tileLayer(url, options) {
          return new TileLayer(url, options);
        }
        var TileLayerWMS = TileLayer.extend({
          // @section
          // @aka TileLayer.WMS options
          // If any custom options not documented here are used, they will be sent to the
          // WMS server as extra parameters in each request URL. This can be useful for
          // [non-standard vendor WMS parameters](https://docs.geoserver.org/stable/en/user/services/wms/vendor.html).
          defaultWmsParams: {
            service: "WMS",
            request: "GetMap",
            // @option layers: String = ''
            // **(required)** Comma-separated list of WMS layers to show.
            layers: "",
            // @option styles: String = ''
            // Comma-separated list of WMS styles.
            styles: "",
            // @option format: String = 'image/jpeg'
            // WMS image format (use `'image/png'` for layers with transparency).
            format: "image/jpeg",
            // @option transparent: Boolean = false
            // If `true`, the WMS service will return images with transparency.
            transparent: false,
            // @option version: String = '1.1.1'
            // Version of the WMS service to use
            version: "1.1.1"
          },
          options: {
            // @option crs: CRS = null
            // Coordinate Reference System to use for the WMS requests, defaults to
            // map CRS. Don't change this if you're not sure what it means.
            crs: null,
            // @option uppercase: Boolean = false
            // If `true`, WMS request parameter keys will be uppercase.
            uppercase: false
          },
          initialize: function(url, options) {
            this._url = url;
            var wmsParams = extend({}, this.defaultWmsParams);
            for (var i4 in options) {
              if (!(i4 in this.options)) {
                wmsParams[i4] = options[i4];
              }
            }
            options = setOptions(this, options);
            var realRetina = options.detectRetina && Browser.retina ? 2 : 1;
            var tileSize = this.getTileSize();
            wmsParams.width = tileSize.x * realRetina;
            wmsParams.height = tileSize.y * realRetina;
            this.wmsParams = wmsParams;
          },
          onAdd: function(map) {
            this._crs = this.options.crs || map.options.crs;
            this._wmsVersion = parseFloat(this.wmsParams.version);
            var projectionKey = this._wmsVersion >= 1.3 ? "crs" : "srs";
            this.wmsParams[projectionKey] = this._crs.code;
            TileLayer.prototype.onAdd.call(this, map);
          },
          getTileUrl: function(coords) {
            var tileBounds = this._tileCoordsToNwSe(coords), crs = this._crs, bounds = toBounds(crs.project(tileBounds[0]), crs.project(tileBounds[1])), min = bounds.min, max = bounds.max, bbox = (this._wmsVersion >= 1.3 && this._crs === EPSG4326 ? [min.y, min.x, max.y, max.x] : [min.x, min.y, max.x, max.y]).join(","), url = TileLayer.prototype.getTileUrl.call(this, coords);
            return url + getParamString(this.wmsParams, url, this.options.uppercase) + (this.options.uppercase ? "&BBOX=" : "&bbox=") + bbox;
          },
          // @method setParams(params: Object, noRedraw?: Boolean): this
          // Merges an object with the new parameters and re-requests tiles on the current screen (unless `noRedraw` was set to true).
          setParams: function(params, noRedraw) {
            extend(this.wmsParams, params);
            if (!noRedraw) {
              this.redraw();
            }
            return this;
          }
        });
        function tileLayerWMS(url, options) {
          return new TileLayerWMS(url, options);
        }
        TileLayer.WMS = TileLayerWMS;
        tileLayer.wms = tileLayerWMS;
        var Renderer = Layer.extend({
          // @section
          // @aka Renderer options
          options: {
            // @option padding: Number = 0.1
            // How much to extend the clip area around the map view (relative to its size)
            // e.g. 0.1 would be 10% of map view in each direction
            padding: 0.1
          },
          initialize: function(options) {
            setOptions(this, options);
            stamp(this);
            this._layers = this._layers || {};
          },
          onAdd: function() {
            if (!this._container) {
              this._initContainer();
              addClass(this._container, "leaflet-zoom-animated");
            }
            this.getPane().appendChild(this._container);
            this._update();
            this.on("update", this._updatePaths, this);
          },
          onRemove: function() {
            this.off("update", this._updatePaths, this);
            this._destroyContainer();
          },
          getEvents: function() {
            var events = {
              viewreset: this._reset,
              zoom: this._onZoom,
              moveend: this._update,
              zoomend: this._onZoomEnd
            };
            if (this._zoomAnimated) {
              events.zoomanim = this._onAnimZoom;
            }
            return events;
          },
          _onAnimZoom: function(ev) {
            this._updateTransform(ev.center, ev.zoom);
          },
          _onZoom: function() {
            this._updateTransform(this._map.getCenter(), this._map.getZoom());
          },
          _updateTransform: function(center, zoom2) {
            var scale2 = this._map.getZoomScale(zoom2, this._zoom), viewHalf = this._map.getSize().multiplyBy(0.5 + this.options.padding), currentCenterPoint = this._map.project(this._center, zoom2), topLeftOffset = viewHalf.multiplyBy(-scale2).add(currentCenterPoint).subtract(this._map._getNewPixelOrigin(center, zoom2));
            if (Browser.any3d) {
              setTransform(this._container, topLeftOffset, scale2);
            } else {
              setPosition(this._container, topLeftOffset);
            }
          },
          _reset: function() {
            this._update();
            this._updateTransform(this._center, this._zoom);
            for (var id in this._layers) {
              this._layers[id]._reset();
            }
          },
          _onZoomEnd: function() {
            for (var id in this._layers) {
              this._layers[id]._project();
            }
          },
          _updatePaths: function() {
            for (var id in this._layers) {
              this._layers[id]._update();
            }
          },
          _update: function() {
            var p3 = this.options.padding, size = this._map.getSize(), min = this._map.containerPointToLayerPoint(size.multiplyBy(-p3)).round();
            this._bounds = new Bounds(min, min.add(size.multiplyBy(1 + p3 * 2)).round());
            this._center = this._map.getCenter();
            this._zoom = this._map.getZoom();
          }
        });
        var Canvas = Renderer.extend({
          // @section
          // @aka Canvas options
          options: {
            // @option tolerance: Number = 0
            // How much to extend the click tolerance around a path/object on the map.
            tolerance: 0
          },
          getEvents: function() {
            var events = Renderer.prototype.getEvents.call(this);
            events.viewprereset = this._onViewPreReset;
            return events;
          },
          _onViewPreReset: function() {
            this._postponeUpdatePaths = true;
          },
          onAdd: function() {
            Renderer.prototype.onAdd.call(this);
            this._draw();
          },
          _initContainer: function() {
            var container = this._container = document.createElement("canvas");
            on(container, "mousemove", this._onMouseMove, this);
            on(container, "click dblclick mousedown mouseup contextmenu", this._onClick, this);
            on(container, "mouseout", this._handleMouseOut, this);
            container["_leaflet_disable_events"] = true;
            this._ctx = container.getContext("2d");
          },
          _destroyContainer: function() {
            cancelAnimFrame(this._redrawRequest);
            delete this._ctx;
            remove(this._container);
            off(this._container);
            delete this._container;
          },
          _updatePaths: function() {
            if (this._postponeUpdatePaths) {
              return;
            }
            var layer;
            this._redrawBounds = null;
            for (var id in this._layers) {
              layer = this._layers[id];
              layer._update();
            }
            this._redraw();
          },
          _update: function() {
            if (this._map._animatingZoom && this._bounds) {
              return;
            }
            Renderer.prototype._update.call(this);
            var b2 = this._bounds, container = this._container, size = b2.getSize(), m3 = Browser.retina ? 2 : 1;
            setPosition(container, b2.min);
            container.width = m3 * size.x;
            container.height = m3 * size.y;
            container.style.width = size.x + "px";
            container.style.height = size.y + "px";
            if (Browser.retina) {
              this._ctx.scale(2, 2);
            }
            this._ctx.translate(-b2.min.x, -b2.min.y);
            this.fire("update");
          },
          _reset: function() {
            Renderer.prototype._reset.call(this);
            if (this._postponeUpdatePaths) {
              this._postponeUpdatePaths = false;
              this._updatePaths();
            }
          },
          _initPath: function(layer) {
            this._updateDashArray(layer);
            this._layers[stamp(layer)] = layer;
            var order = layer._order = {
              layer,
              prev: this._drawLast,
              next: null
            };
            if (this._drawLast) {
              this._drawLast.next = order;
            }
            this._drawLast = order;
            this._drawFirst = this._drawFirst || this._drawLast;
          },
          _addPath: function(layer) {
            this._requestRedraw(layer);
          },
          _removePath: function(layer) {
            var order = layer._order;
            var next = order.next;
            var prev = order.prev;
            if (next) {
              next.prev = prev;
            } else {
              this._drawLast = prev;
            }
            if (prev) {
              prev.next = next;
            } else {
              this._drawFirst = next;
            }
            delete layer._order;
            delete this._layers[stamp(layer)];
            this._requestRedraw(layer);
          },
          _updatePath: function(layer) {
            this._extendRedrawBounds(layer);
            layer._project();
            layer._update();
            this._requestRedraw(layer);
          },
          _updateStyle: function(layer) {
            this._updateDashArray(layer);
            this._requestRedraw(layer);
          },
          _updateDashArray: function(layer) {
            if (typeof layer.options.dashArray === "string") {
              var parts = layer.options.dashArray.split(/[, ]+/), dashArray = [], dashValue, i4;
              for (i4 = 0; i4 < parts.length; i4++) {
                dashValue = Number(parts[i4]);
                if (isNaN(dashValue)) {
                  return;
                }
                dashArray.push(dashValue);
              }
              layer.options._dashArray = dashArray;
            } else {
              layer.options._dashArray = layer.options.dashArray;
            }
          },
          _requestRedraw: function(layer) {
            if (!this._map) {
              return;
            }
            this._extendRedrawBounds(layer);
            this._redrawRequest = this._redrawRequest || requestAnimFrame(this._redraw, this);
          },
          _extendRedrawBounds: function(layer) {
            if (layer._pxBounds) {
              var padding = (layer.options.weight || 0) + 1;
              this._redrawBounds = this._redrawBounds || new Bounds();
              this._redrawBounds.extend(layer._pxBounds.min.subtract([padding, padding]));
              this._redrawBounds.extend(layer._pxBounds.max.add([padding, padding]));
            }
          },
          _redraw: function() {
            this._redrawRequest = null;
            if (this._redrawBounds) {
              this._redrawBounds.min._floor();
              this._redrawBounds.max._ceil();
            }
            this._clear();
            this._draw();
            this._redrawBounds = null;
          },
          _clear: function() {
            var bounds = this._redrawBounds;
            if (bounds) {
              var size = bounds.getSize();
              this._ctx.clearRect(bounds.min.x, bounds.min.y, size.x, size.y);
            } else {
              this._ctx.save();
              this._ctx.setTransform(1, 0, 0, 1, 0, 0);
              this._ctx.clearRect(0, 0, this._container.width, this._container.height);
              this._ctx.restore();
            }
          },
          _draw: function() {
            var layer, bounds = this._redrawBounds;
            this._ctx.save();
            if (bounds) {
              var size = bounds.getSize();
              this._ctx.beginPath();
              this._ctx.rect(bounds.min.x, bounds.min.y, size.x, size.y);
              this._ctx.clip();
            }
            this._drawing = true;
            for (var order = this._drawFirst; order; order = order.next) {
              layer = order.layer;
              if (!bounds || layer._pxBounds && layer._pxBounds.intersects(bounds)) {
                layer._updatePath();
              }
            }
            this._drawing = false;
            this._ctx.restore();
          },
          _updatePoly: function(layer, closed) {
            if (!this._drawing) {
              return;
            }
            var i4, j3, len2, p3, parts = layer._parts, len = parts.length, ctx = this._ctx;
            if (!len) {
              return;
            }
            ctx.beginPath();
            for (i4 = 0; i4 < len; i4++) {
              for (j3 = 0, len2 = parts[i4].length; j3 < len2; j3++) {
                p3 = parts[i4][j3];
                ctx[j3 ? "lineTo" : "moveTo"](p3.x, p3.y);
              }
              if (closed) {
                ctx.closePath();
              }
            }
            this._fillStroke(ctx, layer);
          },
          _updateCircle: function(layer) {
            if (!this._drawing || layer._empty()) {
              return;
            }
            var p3 = layer._point, ctx = this._ctx, r3 = Math.max(Math.round(layer._radius), 1), s3 = (Math.max(Math.round(layer._radiusY), 1) || r3) / r3;
            if (s3 !== 1) {
              ctx.save();
              ctx.scale(1, s3);
            }
            ctx.beginPath();
            ctx.arc(p3.x, p3.y / s3, r3, 0, Math.PI * 2, false);
            if (s3 !== 1) {
              ctx.restore();
            }
            this._fillStroke(ctx, layer);
          },
          _fillStroke: function(ctx, layer) {
            var options = layer.options;
            if (options.fill) {
              ctx.globalAlpha = options.fillOpacity;
              ctx.fillStyle = options.fillColor || options.color;
              ctx.fill(options.fillRule || "evenodd");
            }
            if (options.stroke && options.weight !== 0) {
              if (ctx.setLineDash) {
                ctx.setLineDash(layer.options && layer.options._dashArray || []);
              }
              ctx.globalAlpha = options.opacity;
              ctx.lineWidth = options.weight;
              ctx.strokeStyle = options.color;
              ctx.lineCap = options.lineCap;
              ctx.lineJoin = options.lineJoin;
              ctx.stroke();
            }
          },
          // Canvas obviously doesn't have mouse events for individual drawn objects,
          // so we emulate that by calculating what's under the mouse on mousemove/click manually
          _onClick: function(e3) {
            var point = this._map.mouseEventToLayerPoint(e3), layer, clickedLayer;
            for (var order = this._drawFirst; order; order = order.next) {
              layer = order.layer;
              if (layer.options.interactive && layer._containsPoint(point)) {
                if (!(e3.type === "click" || e3.type === "preclick") || !this._map._draggableMoved(layer)) {
                  clickedLayer = layer;
                }
              }
            }
            this._fireEvent(clickedLayer ? [clickedLayer] : false, e3);
          },
          _onMouseMove: function(e3) {
            if (!this._map || this._map.dragging.moving() || this._map._animatingZoom) {
              return;
            }
            var point = this._map.mouseEventToLayerPoint(e3);
            this._handleMouseHover(e3, point);
          },
          _handleMouseOut: function(e3) {
            var layer = this._hoveredLayer;
            if (layer) {
              removeClass(this._container, "leaflet-interactive");
              this._fireEvent([layer], e3, "mouseout");
              this._hoveredLayer = null;
              this._mouseHoverThrottled = false;
            }
          },
          _handleMouseHover: function(e3, point) {
            if (this._mouseHoverThrottled) {
              return;
            }
            var layer, candidateHoveredLayer;
            for (var order = this._drawFirst; order; order = order.next) {
              layer = order.layer;
              if (layer.options.interactive && layer._containsPoint(point)) {
                candidateHoveredLayer = layer;
              }
            }
            if (candidateHoveredLayer !== this._hoveredLayer) {
              this._handleMouseOut(e3);
              if (candidateHoveredLayer) {
                addClass(this._container, "leaflet-interactive");
                this._fireEvent([candidateHoveredLayer], e3, "mouseover");
                this._hoveredLayer = candidateHoveredLayer;
              }
            }
            this._fireEvent(this._hoveredLayer ? [this._hoveredLayer] : false, e3);
            this._mouseHoverThrottled = true;
            setTimeout(bind(function() {
              this._mouseHoverThrottled = false;
            }, this), 32);
          },
          _fireEvent: function(layers2, e3, type) {
            this._map._fireDOMEvent(e3, type || e3.type, layers2);
          },
          _bringToFront: function(layer) {
            var order = layer._order;
            if (!order) {
              return;
            }
            var next = order.next;
            var prev = order.prev;
            if (next) {
              next.prev = prev;
            } else {
              return;
            }
            if (prev) {
              prev.next = next;
            } else if (next) {
              this._drawFirst = next;
            }
            order.prev = this._drawLast;
            this._drawLast.next = order;
            order.next = null;
            this._drawLast = order;
            this._requestRedraw(layer);
          },
          _bringToBack: function(layer) {
            var order = layer._order;
            if (!order) {
              return;
            }
            var next = order.next;
            var prev = order.prev;
            if (prev) {
              prev.next = next;
            } else {
              return;
            }
            if (next) {
              next.prev = prev;
            } else if (prev) {
              this._drawLast = prev;
            }
            order.prev = null;
            order.next = this._drawFirst;
            this._drawFirst.prev = order;
            this._drawFirst = order;
            this._requestRedraw(layer);
          }
        });
        function canvas(options) {
          return Browser.canvas ? new Canvas(options) : null;
        }
        var vmlCreate = function() {
          try {
            document.namespaces.add("lvml", "urn:schemas-microsoft-com:vml");
            return function(name) {
              return document.createElement("<lvml:" + name + ' class="lvml">');
            };
          } catch (e3) {
          }
          return function(name) {
            return document.createElement("<" + name + ' xmlns="urn:schemas-microsoft.com:vml" class="lvml">');
          };
        }();
        var vmlMixin = {
          _initContainer: function() {
            this._container = create$1("div", "leaflet-vml-container");
          },
          _update: function() {
            if (this._map._animatingZoom) {
              return;
            }
            Renderer.prototype._update.call(this);
            this.fire("update");
          },
          _initPath: function(layer) {
            var container = layer._container = vmlCreate("shape");
            addClass(container, "leaflet-vml-shape " + (this.options.className || ""));
            container.coordsize = "1 1";
            layer._path = vmlCreate("path");
            container.appendChild(layer._path);
            this._updateStyle(layer);
            this._layers[stamp(layer)] = layer;
          },
          _addPath: function(layer) {
            var container = layer._container;
            this._container.appendChild(container);
            if (layer.options.interactive) {
              layer.addInteractiveTarget(container);
            }
          },
          _removePath: function(layer) {
            var container = layer._container;
            remove(container);
            layer.removeInteractiveTarget(container);
            delete this._layers[stamp(layer)];
          },
          _updateStyle: function(layer) {
            var stroke = layer._stroke, fill = layer._fill, options = layer.options, container = layer._container;
            container.stroked = !!options.stroke;
            container.filled = !!options.fill;
            if (options.stroke) {
              if (!stroke) {
                stroke = layer._stroke = vmlCreate("stroke");
              }
              container.appendChild(stroke);
              stroke.weight = options.weight + "px";
              stroke.color = options.color;
              stroke.opacity = options.opacity;
              if (options.dashArray) {
                stroke.dashStyle = isArray(options.dashArray) ? options.dashArray.join(" ") : options.dashArray.replace(/( *, *)/g, " ");
              } else {
                stroke.dashStyle = "";
              }
              stroke.endcap = options.lineCap.replace("butt", "flat");
              stroke.joinstyle = options.lineJoin;
            } else if (stroke) {
              container.removeChild(stroke);
              layer._stroke = null;
            }
            if (options.fill) {
              if (!fill) {
                fill = layer._fill = vmlCreate("fill");
              }
              container.appendChild(fill);
              fill.color = options.fillColor || options.color;
              fill.opacity = options.fillOpacity;
            } else if (fill) {
              container.removeChild(fill);
              layer._fill = null;
            }
          },
          _updateCircle: function(layer) {
            var p3 = layer._point.round(), r3 = Math.round(layer._radius), r22 = Math.round(layer._radiusY || r3);
            this._setPath(layer, layer._empty() ? "M0 0" : "AL " + p3.x + "," + p3.y + " " + r3 + "," + r22 + " 0," + 65535 * 360);
          },
          _setPath: function(layer, path) {
            layer._path.v = path;
          },
          _bringToFront: function(layer) {
            toFront(layer._container);
          },
          _bringToBack: function(layer) {
            toBack(layer._container);
          }
        };
        var create = Browser.vml ? vmlCreate : svgCreate;
        var SVG = Renderer.extend({
          _initContainer: function() {
            this._container = create("svg");
            this._container.setAttribute("pointer-events", "none");
            this._rootGroup = create("g");
            this._container.appendChild(this._rootGroup);
          },
          _destroyContainer: function() {
            remove(this._container);
            off(this._container);
            delete this._container;
            delete this._rootGroup;
            delete this._svgSize;
          },
          _update: function() {
            if (this._map._animatingZoom && this._bounds) {
              return;
            }
            Renderer.prototype._update.call(this);
            var b2 = this._bounds, size = b2.getSize(), container = this._container;
            if (!this._svgSize || !this._svgSize.equals(size)) {
              this._svgSize = size;
              container.setAttribute("width", size.x);
              container.setAttribute("height", size.y);
            }
            setPosition(container, b2.min);
            container.setAttribute("viewBox", [b2.min.x, b2.min.y, size.x, size.y].join(" "));
            this.fire("update");
          },
          // methods below are called by vector layers implementations
          _initPath: function(layer) {
            var path = layer._path = create("path");
            if (layer.options.className) {
              addClass(path, layer.options.className);
            }
            if (layer.options.interactive) {
              addClass(path, "leaflet-interactive");
            }
            this._updateStyle(layer);
            this._layers[stamp(layer)] = layer;
          },
          _addPath: function(layer) {
            if (!this._rootGroup) {
              this._initContainer();
            }
            this._rootGroup.appendChild(layer._path);
            layer.addInteractiveTarget(layer._path);
          },
          _removePath: function(layer) {
            remove(layer._path);
            layer.removeInteractiveTarget(layer._path);
            delete this._layers[stamp(layer)];
          },
          _updatePath: function(layer) {
            layer._project();
            layer._update();
          },
          _updateStyle: function(layer) {
            var path = layer._path, options = layer.options;
            if (!path) {
              return;
            }
            if (options.stroke) {
              path.setAttribute("stroke", options.color);
              path.setAttribute("stroke-opacity", options.opacity);
              path.setAttribute("stroke-width", options.weight);
              path.setAttribute("stroke-linecap", options.lineCap);
              path.setAttribute("stroke-linejoin", options.lineJoin);
              if (options.dashArray) {
                path.setAttribute("stroke-dasharray", options.dashArray);
              } else {
                path.removeAttribute("stroke-dasharray");
              }
              if (options.dashOffset) {
                path.setAttribute("stroke-dashoffset", options.dashOffset);
              } else {
                path.removeAttribute("stroke-dashoffset");
              }
            } else {
              path.setAttribute("stroke", "none");
            }
            if (options.fill) {
              path.setAttribute("fill", options.fillColor || options.color);
              path.setAttribute("fill-opacity", options.fillOpacity);
              path.setAttribute("fill-rule", options.fillRule || "evenodd");
            } else {
              path.setAttribute("fill", "none");
            }
          },
          _updatePoly: function(layer, closed) {
            this._setPath(layer, pointsToPath(layer._parts, closed));
          },
          _updateCircle: function(layer) {
            var p3 = layer._point, r3 = Math.max(Math.round(layer._radius), 1), r22 = Math.max(Math.round(layer._radiusY), 1) || r3, arc = "a" + r3 + "," + r22 + " 0 1,0 ";
            var d3 = layer._empty() ? "M0 0" : "M" + (p3.x - r3) + "," + p3.y + arc + r3 * 2 + ",0 " + arc + -r3 * 2 + ",0 ";
            this._setPath(layer, d3);
          },
          _setPath: function(layer, path) {
            layer._path.setAttribute("d", path);
          },
          // SVG does not have the concept of zIndex so we resort to changing the DOM order of elements
          _bringToFront: function(layer) {
            toFront(layer._path);
          },
          _bringToBack: function(layer) {
            toBack(layer._path);
          }
        });
        if (Browser.vml) {
          SVG.include(vmlMixin);
        }
        function svg(options) {
          return Browser.svg || Browser.vml ? new SVG(options) : null;
        }
        Map2.include({
          // @namespace Map; @method getRenderer(layer: Path): Renderer
          // Returns the instance of `Renderer` that should be used to render the given
          // `Path`. It will ensure that the `renderer` options of the map and paths
          // are respected, and that the renderers do exist on the map.
          getRenderer: function(layer) {
            var renderer = layer.options.renderer || this._getPaneRenderer(layer.options.pane) || this.options.renderer || this._renderer;
            if (!renderer) {
              renderer = this._renderer = this._createRenderer();
            }
            if (!this.hasLayer(renderer)) {
              this.addLayer(renderer);
            }
            return renderer;
          },
          _getPaneRenderer: function(name) {
            if (name === "overlayPane" || name === void 0) {
              return false;
            }
            var renderer = this._paneRenderers[name];
            if (renderer === void 0) {
              renderer = this._createRenderer({ pane: name });
              this._paneRenderers[name] = renderer;
            }
            return renderer;
          },
          _createRenderer: function(options) {
            return this.options.preferCanvas && canvas(options) || svg(options);
          }
        });
        var Rectangle = Polygon.extend({
          initialize: function(latLngBounds, options) {
            Polygon.prototype.initialize.call(this, this._boundsToLatLngs(latLngBounds), options);
          },
          // @method setBounds(latLngBounds: LatLngBounds): this
          // Redraws the rectangle with the passed bounds.
          setBounds: function(latLngBounds) {
            return this.setLatLngs(this._boundsToLatLngs(latLngBounds));
          },
          _boundsToLatLngs: function(latLngBounds) {
            latLngBounds = toLatLngBounds(latLngBounds);
            return [
              latLngBounds.getSouthWest(),
              latLngBounds.getNorthWest(),
              latLngBounds.getNorthEast(),
              latLngBounds.getSouthEast()
            ];
          }
        });
        function rectangle(latLngBounds, options) {
          return new Rectangle(latLngBounds, options);
        }
        SVG.create = create;
        SVG.pointsToPath = pointsToPath;
        GeoJSON.geometryToLayer = geometryToLayer;
        GeoJSON.coordsToLatLng = coordsToLatLng;
        GeoJSON.coordsToLatLngs = coordsToLatLngs;
        GeoJSON.latLngToCoords = latLngToCoords;
        GeoJSON.latLngsToCoords = latLngsToCoords;
        GeoJSON.getFeature = getFeature;
        GeoJSON.asFeature = asFeature;
        Map2.mergeOptions({
          // @option boxZoom: Boolean = true
          // Whether the map can be zoomed to a rectangular area specified by
          // dragging the mouse while pressing the shift key.
          boxZoom: true
        });
        var BoxZoom = Handler.extend({
          initialize: function(map) {
            this._map = map;
            this._container = map._container;
            this._pane = map._panes.overlayPane;
            this._resetStateTimeout = 0;
            map.on("unload", this._destroy, this);
          },
          addHooks: function() {
            on(this._container, "mousedown", this._onMouseDown, this);
          },
          removeHooks: function() {
            off(this._container, "mousedown", this._onMouseDown, this);
          },
          moved: function() {
            return this._moved;
          },
          _destroy: function() {
            remove(this._pane);
            delete this._pane;
          },
          _resetState: function() {
            this._resetStateTimeout = 0;
            this._moved = false;
          },
          _clearDeferredResetState: function() {
            if (this._resetStateTimeout !== 0) {
              clearTimeout(this._resetStateTimeout);
              this._resetStateTimeout = 0;
            }
          },
          _onMouseDown: function(e3) {
            if (!e3.shiftKey || e3.which !== 1 && e3.button !== 1) {
              return false;
            }
            this._clearDeferredResetState();
            this._resetState();
            disableTextSelection();
            disableImageDrag();
            this._startPoint = this._map.mouseEventToContainerPoint(e3);
            on(document, {
              contextmenu: stop,
              mousemove: this._onMouseMove,
              mouseup: this._onMouseUp,
              keydown: this._onKeyDown
            }, this);
          },
          _onMouseMove: function(e3) {
            if (!this._moved) {
              this._moved = true;
              this._box = create$1("div", "leaflet-zoom-box", this._container);
              addClass(this._container, "leaflet-crosshair");
              this._map.fire("boxzoomstart");
            }
            this._point = this._map.mouseEventToContainerPoint(e3);
            var bounds = new Bounds(this._point, this._startPoint), size = bounds.getSize();
            setPosition(this._box, bounds.min);
            this._box.style.width = size.x + "px";
            this._box.style.height = size.y + "px";
          },
          _finish: function() {
            if (this._moved) {
              remove(this._box);
              removeClass(this._container, "leaflet-crosshair");
            }
            enableTextSelection();
            enableImageDrag();
            off(document, {
              contextmenu: stop,
              mousemove: this._onMouseMove,
              mouseup: this._onMouseUp,
              keydown: this._onKeyDown
            }, this);
          },
          _onMouseUp: function(e3) {
            if (e3.which !== 1 && e3.button !== 1) {
              return;
            }
            this._finish();
            if (!this._moved) {
              return;
            }
            this._clearDeferredResetState();
            this._resetStateTimeout = setTimeout(bind(this._resetState, this), 0);
            var bounds = new LatLngBounds(
              this._map.containerPointToLatLng(this._startPoint),
              this._map.containerPointToLatLng(this._point)
            );
            this._map.fitBounds(bounds).fire("boxzoomend", { boxZoomBounds: bounds });
          },
          _onKeyDown: function(e3) {
            if (e3.keyCode === 27) {
              this._finish();
              this._clearDeferredResetState();
              this._resetState();
            }
          }
        });
        Map2.addInitHook("addHandler", "boxZoom", BoxZoom);
        Map2.mergeOptions({
          // @option doubleClickZoom: Boolean|String = true
          // Whether the map can be zoomed in by double clicking on it and
          // zoomed out by double clicking while holding shift. If passed
          // `'center'`, double-click zoom will zoom to the center of the
          //  view regardless of where the mouse was.
          doubleClickZoom: true
        });
        var DoubleClickZoom = Handler.extend({
          addHooks: function() {
            this._map.on("dblclick", this._onDoubleClick, this);
          },
          removeHooks: function() {
            this._map.off("dblclick", this._onDoubleClick, this);
          },
          _onDoubleClick: function(e3) {
            var map = this._map, oldZoom = map.getZoom(), delta = map.options.zoomDelta, zoom2 = e3.originalEvent.shiftKey ? oldZoom - delta : oldZoom + delta;
            if (map.options.doubleClickZoom === "center") {
              map.setZoom(zoom2);
            } else {
              map.setZoomAround(e3.containerPoint, zoom2);
            }
          }
        });
        Map2.addInitHook("addHandler", "doubleClickZoom", DoubleClickZoom);
        Map2.mergeOptions({
          // @option dragging: Boolean = true
          // Whether the map is draggable with mouse/touch or not.
          dragging: true,
          // @section Panning Inertia Options
          // @option inertia: Boolean = *
          // If enabled, panning of the map will have an inertia effect where
          // the map builds momentum while dragging and continues moving in
          // the same direction for some time. Feels especially nice on touch
          // devices. Enabled by default.
          inertia: true,
          // @option inertiaDeceleration: Number = 3000
          // The rate with which the inertial movement slows down, in pixels/second².
          inertiaDeceleration: 3400,
          // px/s^2
          // @option inertiaMaxSpeed: Number = Infinity
          // Max speed of the inertial movement, in pixels/second.
          inertiaMaxSpeed: Infinity,
          // px/s
          // @option easeLinearity: Number = 0.2
          easeLinearity: 0.2,
          // TODO refactor, move to CRS
          // @option worldCopyJump: Boolean = false
          // With this option enabled, the map tracks when you pan to another "copy"
          // of the world and seamlessly jumps to the original one so that all overlays
          // like markers and vector layers are still visible.
          worldCopyJump: false,
          // @option maxBoundsViscosity: Number = 0.0
          // If `maxBounds` is set, this option will control how solid the bounds
          // are when dragging the map around. The default value of `0.0` allows the
          // user to drag outside the bounds at normal speed, higher values will
          // slow down map dragging outside bounds, and `1.0` makes the bounds fully
          // solid, preventing the user from dragging outside the bounds.
          maxBoundsViscosity: 0
        });
        var Drag = Handler.extend({
          addHooks: function() {
            if (!this._draggable) {
              var map = this._map;
              this._draggable = new Draggable(map._mapPane, map._container);
              this._draggable.on({
                dragstart: this._onDragStart,
                drag: this._onDrag,
                dragend: this._onDragEnd
              }, this);
              this._draggable.on("predrag", this._onPreDragLimit, this);
              if (map.options.worldCopyJump) {
                this._draggable.on("predrag", this._onPreDragWrap, this);
                map.on("zoomend", this._onZoomEnd, this);
                map.whenReady(this._onZoomEnd, this);
              }
            }
            addClass(this._map._container, "leaflet-grab leaflet-touch-drag");
            this._draggable.enable();
            this._positions = [];
            this._times = [];
          },
          removeHooks: function() {
            removeClass(this._map._container, "leaflet-grab");
            removeClass(this._map._container, "leaflet-touch-drag");
            this._draggable.disable();
          },
          moved: function() {
            return this._draggable && this._draggable._moved;
          },
          moving: function() {
            return this._draggable && this._draggable._moving;
          },
          _onDragStart: function() {
            var map = this._map;
            map._stop();
            if (this._map.options.maxBounds && this._map.options.maxBoundsViscosity) {
              var bounds = toLatLngBounds(this._map.options.maxBounds);
              this._offsetLimit = toBounds(
                this._map.latLngToContainerPoint(bounds.getNorthWest()).multiplyBy(-1),
                this._map.latLngToContainerPoint(bounds.getSouthEast()).multiplyBy(-1).add(this._map.getSize())
              );
              this._viscosity = Math.min(1, Math.max(0, this._map.options.maxBoundsViscosity));
            } else {
              this._offsetLimit = null;
            }
            map.fire("movestart").fire("dragstart");
            if (map.options.inertia) {
              this._positions = [];
              this._times = [];
            }
          },
          _onDrag: function(e3) {
            if (this._map.options.inertia) {
              var time = this._lastTime = +/* @__PURE__ */ new Date(), pos = this._lastPos = this._draggable._absPos || this._draggable._newPos;
              this._positions.push(pos);
              this._times.push(time);
              this._prunePositions(time);
            }
            this._map.fire("move", e3).fire("drag", e3);
          },
          _prunePositions: function(time) {
            while (this._positions.length > 1 && time - this._times[0] > 50) {
              this._positions.shift();
              this._times.shift();
            }
          },
          _onZoomEnd: function() {
            var pxCenter = this._map.getSize().divideBy(2), pxWorldCenter = this._map.latLngToLayerPoint([0, 0]);
            this._initialWorldOffset = pxWorldCenter.subtract(pxCenter).x;
            this._worldWidth = this._map.getPixelWorldBounds().getSize().x;
          },
          _viscousLimit: function(value, threshold) {
            return value - (value - threshold) * this._viscosity;
          },
          _onPreDragLimit: function() {
            if (!this._viscosity || !this._offsetLimit) {
              return;
            }
            var offset = this._draggable._newPos.subtract(this._draggable._startPos);
            var limit = this._offsetLimit;
            if (offset.x < limit.min.x) {
              offset.x = this._viscousLimit(offset.x, limit.min.x);
            }
            if (offset.y < limit.min.y) {
              offset.y = this._viscousLimit(offset.y, limit.min.y);
            }
            if (offset.x > limit.max.x) {
              offset.x = this._viscousLimit(offset.x, limit.max.x);
            }
            if (offset.y > limit.max.y) {
              offset.y = this._viscousLimit(offset.y, limit.max.y);
            }
            this._draggable._newPos = this._draggable._startPos.add(offset);
          },
          _onPreDragWrap: function() {
            var worldWidth = this._worldWidth, halfWidth = Math.round(worldWidth / 2), dx = this._initialWorldOffset, x2 = this._draggable._newPos.x, newX1 = (x2 - halfWidth + dx) % worldWidth + halfWidth - dx, newX2 = (x2 + halfWidth + dx) % worldWidth - halfWidth - dx, newX = Math.abs(newX1 + dx) < Math.abs(newX2 + dx) ? newX1 : newX2;
            this._draggable._absPos = this._draggable._newPos.clone();
            this._draggable._newPos.x = newX;
          },
          _onDragEnd: function(e3) {
            var map = this._map, options = map.options, noInertia = !options.inertia || e3.noInertia || this._times.length < 2;
            map.fire("dragend", e3);
            if (noInertia) {
              map.fire("moveend");
            } else {
              this._prunePositions(+/* @__PURE__ */ new Date());
              var direction = this._lastPos.subtract(this._positions[0]), duration = (this._lastTime - this._times[0]) / 1e3, ease = options.easeLinearity, speedVector = direction.multiplyBy(ease / duration), speed = speedVector.distanceTo([0, 0]), limitedSpeed = Math.min(options.inertiaMaxSpeed, speed), limitedSpeedVector = speedVector.multiplyBy(limitedSpeed / speed), decelerationDuration = limitedSpeed / (options.inertiaDeceleration * ease), offset = limitedSpeedVector.multiplyBy(-decelerationDuration / 2).round();
              if (!offset.x && !offset.y) {
                map.fire("moveend");
              } else {
                offset = map._limitOffset(offset, map.options.maxBounds);
                requestAnimFrame(function() {
                  map.panBy(offset, {
                    duration: decelerationDuration,
                    easeLinearity: ease,
                    noMoveStart: true,
                    animate: true
                  });
                });
              }
            }
          }
        });
        Map2.addInitHook("addHandler", "dragging", Drag);
        Map2.mergeOptions({
          // @option keyboard: Boolean = true
          // Makes the map focusable and allows users to navigate the map with keyboard
          // arrows and `+`/`-` keys.
          keyboard: true,
          // @option keyboardPanDelta: Number = 80
          // Amount of pixels to pan when pressing an arrow key.
          keyboardPanDelta: 80
        });
        var Keyboard = Handler.extend({
          keyCodes: {
            left: [37],
            right: [39],
            down: [40],
            up: [38],
            zoomIn: [187, 107, 61, 171],
            zoomOut: [189, 109, 54, 173]
          },
          initialize: function(map) {
            this._map = map;
            this._setPanDelta(map.options.keyboardPanDelta);
            this._setZoomDelta(map.options.zoomDelta);
          },
          addHooks: function() {
            var container = this._map._container;
            if (container.tabIndex <= 0) {
              container.tabIndex = "0";
            }
            on(container, {
              focus: this._onFocus,
              blur: this._onBlur,
              mousedown: this._onMouseDown
            }, this);
            this._map.on({
              focus: this._addHooks,
              blur: this._removeHooks
            }, this);
          },
          removeHooks: function() {
            this._removeHooks();
            off(this._map._container, {
              focus: this._onFocus,
              blur: this._onBlur,
              mousedown: this._onMouseDown
            }, this);
            this._map.off({
              focus: this._addHooks,
              blur: this._removeHooks
            }, this);
          },
          _onMouseDown: function() {
            if (this._focused) {
              return;
            }
            var body = document.body, docEl = document.documentElement, top = body.scrollTop || docEl.scrollTop, left = body.scrollLeft || docEl.scrollLeft;
            this._map._container.focus();
            window.scrollTo(left, top);
          },
          _onFocus: function() {
            this._focused = true;
            this._map.fire("focus");
          },
          _onBlur: function() {
            this._focused = false;
            this._map.fire("blur");
          },
          _setPanDelta: function(panDelta) {
            var keys = this._panKeys = {}, codes = this.keyCodes, i4, len;
            for (i4 = 0, len = codes.left.length; i4 < len; i4++) {
              keys[codes.left[i4]] = [-1 * panDelta, 0];
            }
            for (i4 = 0, len = codes.right.length; i4 < len; i4++) {
              keys[codes.right[i4]] = [panDelta, 0];
            }
            for (i4 = 0, len = codes.down.length; i4 < len; i4++) {
              keys[codes.down[i4]] = [0, panDelta];
            }
            for (i4 = 0, len = codes.up.length; i4 < len; i4++) {
              keys[codes.up[i4]] = [0, -1 * panDelta];
            }
          },
          _setZoomDelta: function(zoomDelta) {
            var keys = this._zoomKeys = {}, codes = this.keyCodes, i4, len;
            for (i4 = 0, len = codes.zoomIn.length; i4 < len; i4++) {
              keys[codes.zoomIn[i4]] = zoomDelta;
            }
            for (i4 = 0, len = codes.zoomOut.length; i4 < len; i4++) {
              keys[codes.zoomOut[i4]] = -zoomDelta;
            }
          },
          _addHooks: function() {
            on(document, "keydown", this._onKeyDown, this);
          },
          _removeHooks: function() {
            off(document, "keydown", this._onKeyDown, this);
          },
          _onKeyDown: function(e3) {
            if (e3.altKey || e3.ctrlKey || e3.metaKey) {
              return;
            }
            var key = e3.keyCode, map = this._map, offset;
            if (key in this._panKeys) {
              if (!map._panAnim || !map._panAnim._inProgress) {
                offset = this._panKeys[key];
                if (e3.shiftKey) {
                  offset = toPoint(offset).multiplyBy(3);
                }
                if (map.options.maxBounds) {
                  offset = map._limitOffset(toPoint(offset), map.options.maxBounds);
                }
                if (map.options.worldCopyJump) {
                  var newLatLng = map.wrapLatLng(map.unproject(map.project(map.getCenter()).add(offset)));
                  map.panTo(newLatLng);
                } else {
                  map.panBy(offset);
                }
              }
            } else if (key in this._zoomKeys) {
              map.setZoom(map.getZoom() + (e3.shiftKey ? 3 : 1) * this._zoomKeys[key]);
            } else if (key === 27 && map._popup && map._popup.options.closeOnEscapeKey) {
              map.closePopup();
            } else {
              return;
            }
            stop(e3);
          }
        });
        Map2.addInitHook("addHandler", "keyboard", Keyboard);
        Map2.mergeOptions({
          // @section Mouse wheel options
          // @option scrollWheelZoom: Boolean|String = true
          // Whether the map can be zoomed by using the mouse wheel. If passed `'center'`,
          // it will zoom to the center of the view regardless of where the mouse was.
          scrollWheelZoom: true,
          // @option wheelDebounceTime: Number = 40
          // Limits the rate at which a wheel can fire (in milliseconds). By default
          // user can't zoom via wheel more often than once per 40 ms.
          wheelDebounceTime: 40,
          // @option wheelPxPerZoomLevel: Number = 60
          // How many scroll pixels (as reported by [L.DomEvent.getWheelDelta](#domevent-getwheeldelta))
          // mean a change of one full zoom level. Smaller values will make wheel-zooming
          // faster (and vice versa).
          wheelPxPerZoomLevel: 60
        });
        var ScrollWheelZoom = Handler.extend({
          addHooks: function() {
            on(this._map._container, "wheel", this._onWheelScroll, this);
            this._delta = 0;
          },
          removeHooks: function() {
            off(this._map._container, "wheel", this._onWheelScroll, this);
          },
          _onWheelScroll: function(e3) {
            var delta = getWheelDelta(e3);
            var debounce = this._map.options.wheelDebounceTime;
            this._delta += delta;
            this._lastMousePos = this._map.mouseEventToContainerPoint(e3);
            if (!this._startTime) {
              this._startTime = +/* @__PURE__ */ new Date();
            }
            var left = Math.max(debounce - (+/* @__PURE__ */ new Date() - this._startTime), 0);
            clearTimeout(this._timer);
            this._timer = setTimeout(bind(this._performZoom, this), left);
            stop(e3);
          },
          _performZoom: function() {
            var map = this._map, zoom2 = map.getZoom(), snap = this._map.options.zoomSnap || 0;
            map._stop();
            var d22 = this._delta / (this._map.options.wheelPxPerZoomLevel * 4), d3 = 4 * Math.log(2 / (1 + Math.exp(-Math.abs(d22)))) / Math.LN2, d4 = snap ? Math.ceil(d3 / snap) * snap : d3, delta = map._limitZoom(zoom2 + (this._delta > 0 ? d4 : -d4)) - zoom2;
            this._delta = 0;
            this._startTime = null;
            if (!delta) {
              return;
            }
            if (map.options.scrollWheelZoom === "center") {
              map.setZoom(zoom2 + delta);
            } else {
              map.setZoomAround(this._lastMousePos, zoom2 + delta);
            }
          }
        });
        Map2.addInitHook("addHandler", "scrollWheelZoom", ScrollWheelZoom);
        var tapHoldDelay = 600;
        Map2.mergeOptions({
          // @section Touch interaction options
          // @option tapHold: Boolean
          // Enables simulation of `contextmenu` event, default is `true` for mobile Safari.
          tapHold: Browser.touchNative && Browser.safari && Browser.mobile,
          // @option tapTolerance: Number = 15
          // The max number of pixels a user can shift his finger during touch
          // for it to be considered a valid tap.
          tapTolerance: 15
        });
        var TapHold = Handler.extend({
          addHooks: function() {
            on(this._map._container, "touchstart", this._onDown, this);
          },
          removeHooks: function() {
            off(this._map._container, "touchstart", this._onDown, this);
          },
          _onDown: function(e3) {
            clearTimeout(this._holdTimeout);
            if (e3.touches.length !== 1) {
              return;
            }
            var first = e3.touches[0];
            this._startPos = this._newPos = new Point(first.clientX, first.clientY);
            this._holdTimeout = setTimeout(bind(function() {
              this._cancel();
              if (!this._isTapValid()) {
                return;
              }
              on(document, "touchend", preventDefault);
              on(document, "touchend touchcancel", this._cancelClickPrevent);
              this._simulateEvent("contextmenu", first);
            }, this), tapHoldDelay);
            on(document, "touchend touchcancel contextmenu", this._cancel, this);
            on(document, "touchmove", this._onMove, this);
          },
          _cancelClickPrevent: function cancelClickPrevent() {
            off(document, "touchend", preventDefault);
            off(document, "touchend touchcancel", cancelClickPrevent);
          },
          _cancel: function() {
            clearTimeout(this._holdTimeout);
            off(document, "touchend touchcancel contextmenu", this._cancel, this);
            off(document, "touchmove", this._onMove, this);
          },
          _onMove: function(e3) {
            var first = e3.touches[0];
            this._newPos = new Point(first.clientX, first.clientY);
          },
          _isTapValid: function() {
            return this._newPos.distanceTo(this._startPos) <= this._map.options.tapTolerance;
          },
          _simulateEvent: function(type, e3) {
            var simulatedEvent = new MouseEvent(type, {
              bubbles: true,
              cancelable: true,
              view: window,
              // detail: 1,
              screenX: e3.screenX,
              screenY: e3.screenY,
              clientX: e3.clientX,
              clientY: e3.clientY
              // button: 2,
              // buttons: 2
            });
            simulatedEvent._simulated = true;
            e3.target.dispatchEvent(simulatedEvent);
          }
        });
        Map2.addInitHook("addHandler", "tapHold", TapHold);
        Map2.mergeOptions({
          // @section Touch interaction options
          // @option touchZoom: Boolean|String = *
          // Whether the map can be zoomed by touch-dragging with two fingers. If
          // passed `'center'`, it will zoom to the center of the view regardless of
          // where the touch events (fingers) were. Enabled for touch-capable web
          // browsers.
          touchZoom: Browser.touch,
          // @option bounceAtZoomLimits: Boolean = true
          // Set it to false if you don't want the map to zoom beyond min/max zoom
          // and then bounce back when pinch-zooming.
          bounceAtZoomLimits: true
        });
        var TouchZoom = Handler.extend({
          addHooks: function() {
            addClass(this._map._container, "leaflet-touch-zoom");
            on(this._map._container, "touchstart", this._onTouchStart, this);
          },
          removeHooks: function() {
            removeClass(this._map._container, "leaflet-touch-zoom");
            off(this._map._container, "touchstart", this._onTouchStart, this);
          },
          _onTouchStart: function(e3) {
            var map = this._map;
            if (!e3.touches || e3.touches.length !== 2 || map._animatingZoom || this._zooming) {
              return;
            }
            var p1 = map.mouseEventToContainerPoint(e3.touches[0]), p22 = map.mouseEventToContainerPoint(e3.touches[1]);
            this._centerPoint = map.getSize()._divideBy(2);
            this._startLatLng = map.containerPointToLatLng(this._centerPoint);
            if (map.options.touchZoom !== "center") {
              this._pinchStartLatLng = map.containerPointToLatLng(p1.add(p22)._divideBy(2));
            }
            this._startDist = p1.distanceTo(p22);
            this._startZoom = map.getZoom();
            this._moved = false;
            this._zooming = true;
            map._stop();
            on(document, "touchmove", this._onTouchMove, this);
            on(document, "touchend touchcancel", this._onTouchEnd, this);
            preventDefault(e3);
          },
          _onTouchMove: function(e3) {
            if (!e3.touches || e3.touches.length !== 2 || !this._zooming) {
              return;
            }
            var map = this._map, p1 = map.mouseEventToContainerPoint(e3.touches[0]), p22 = map.mouseEventToContainerPoint(e3.touches[1]), scale2 = p1.distanceTo(p22) / this._startDist;
            this._zoom = map.getScaleZoom(scale2, this._startZoom);
            if (!map.options.bounceAtZoomLimits && (this._zoom < map.getMinZoom() && scale2 < 1 || this._zoom > map.getMaxZoom() && scale2 > 1)) {
              this._zoom = map._limitZoom(this._zoom);
            }
            if (map.options.touchZoom === "center") {
              this._center = this._startLatLng;
              if (scale2 === 1) {
                return;
              }
            } else {
              var delta = p1._add(p22)._divideBy(2)._subtract(this._centerPoint);
              if (scale2 === 1 && delta.x === 0 && delta.y === 0) {
                return;
              }
              this._center = map.unproject(map.project(this._pinchStartLatLng, this._zoom).subtract(delta), this._zoom);
            }
            if (!this._moved) {
              map._moveStart(true, false);
              this._moved = true;
            }
            cancelAnimFrame(this._animRequest);
            var moveFn = bind(map._move, map, this._center, this._zoom, { pinch: true, round: false }, void 0);
            this._animRequest = requestAnimFrame(moveFn, this, true);
            preventDefault(e3);
          },
          _onTouchEnd: function() {
            if (!this._moved || !this._zooming) {
              this._zooming = false;
              return;
            }
            this._zooming = false;
            cancelAnimFrame(this._animRequest);
            off(document, "touchmove", this._onTouchMove, this);
            off(document, "touchend touchcancel", this._onTouchEnd, this);
            if (this._map.options.zoomAnimation) {
              this._map._animateZoom(this._center, this._map._limitZoom(this._zoom), true, this._map.options.zoomSnap);
            } else {
              this._map._resetView(this._center, this._map._limitZoom(this._zoom));
            }
          }
        });
        Map2.addInitHook("addHandler", "touchZoom", TouchZoom);
        Map2.BoxZoom = BoxZoom;
        Map2.DoubleClickZoom = DoubleClickZoom;
        Map2.Drag = Drag;
        Map2.Keyboard = Keyboard;
        Map2.ScrollWheelZoom = ScrollWheelZoom;
        Map2.TapHold = TapHold;
        Map2.TouchZoom = TouchZoom;
        exports2.Bounds = Bounds;
        exports2.Browser = Browser;
        exports2.CRS = CRS;
        exports2.Canvas = Canvas;
        exports2.Circle = Circle;
        exports2.CircleMarker = CircleMarker;
        exports2.Class = Class;
        exports2.Control = Control;
        exports2.DivIcon = DivIcon;
        exports2.DivOverlay = DivOverlay;
        exports2.DomEvent = DomEvent;
        exports2.DomUtil = DomUtil;
        exports2.Draggable = Draggable;
        exports2.Evented = Evented;
        exports2.FeatureGroup = FeatureGroup;
        exports2.GeoJSON = GeoJSON;
        exports2.GridLayer = GridLayer;
        exports2.Handler = Handler;
        exports2.Icon = Icon;
        exports2.ImageOverlay = ImageOverlay;
        exports2.LatLng = LatLng;
        exports2.LatLngBounds = LatLngBounds;
        exports2.Layer = Layer;
        exports2.LayerGroup = LayerGroup;
        exports2.LineUtil = LineUtil;
        exports2.Map = Map2;
        exports2.Marker = Marker;
        exports2.Mixin = Mixin;
        exports2.Path = Path;
        exports2.Point = Point;
        exports2.PolyUtil = PolyUtil;
        exports2.Polygon = Polygon;
        exports2.Polyline = Polyline;
        exports2.Popup = Popup;
        exports2.PosAnimation = PosAnimation;
        exports2.Projection = index;
        exports2.Rectangle = Rectangle;
        exports2.Renderer = Renderer;
        exports2.SVG = SVG;
        exports2.SVGOverlay = SVGOverlay;
        exports2.TileLayer = TileLayer;
        exports2.Tooltip = Tooltip;
        exports2.Transformation = Transformation;
        exports2.Util = Util;
        exports2.VideoOverlay = VideoOverlay;
        exports2.bind = bind;
        exports2.bounds = toBounds;
        exports2.canvas = canvas;
        exports2.circle = circle;
        exports2.circleMarker = circleMarker;
        exports2.control = control;
        exports2.divIcon = divIcon;
        exports2.extend = extend;
        exports2.featureGroup = featureGroup;
        exports2.geoJSON = geoJSON;
        exports2.geoJson = geoJson;
        exports2.gridLayer = gridLayer;
        exports2.icon = icon;
        exports2.imageOverlay = imageOverlay;
        exports2.latLng = toLatLng;
        exports2.latLngBounds = toLatLngBounds;
        exports2.layerGroup = layerGroup;
        exports2.map = createMap;
        exports2.marker = marker;
        exports2.point = toPoint;
        exports2.polygon = polygon;
        exports2.polyline = polyline;
        exports2.popup = popup;
        exports2.rectangle = rectangle;
        exports2.setOptions = setOptions;
        exports2.stamp = stamp;
        exports2.svg = svg;
        exports2.svgOverlay = svgOverlay;
        exports2.tileLayer = tileLayer;
        exports2.tooltip = tooltip;
        exports2.transformation = toTransformation;
        exports2.version = version;
        exports2.videoOverlay = videoOverlay;
        var oldL = window.L;
        exports2.noConflict = function() {
          window.L = oldL;
          return this;
        };
        window.L = exports2;
      });
    }
  });

  // src/core/adapters/nominatim.ts
  function computeCorridorViewbox(searchCoordinates, padDeg = 1) {
    if (!searchCoordinates) return void 0;
    const minLon = Math.min(searchCoordinates.departure.longitude, searchCoordinates.arrival.longitude) - padDeg;
    const maxLon = Math.max(searchCoordinates.departure.longitude, searchCoordinates.arrival.longitude) + padDeg;
    const minLat = Math.min(searchCoordinates.departure.latitude, searchCoordinates.arrival.latitude) - padDeg;
    const maxLat = Math.max(searchCoordinates.departure.latitude, searchCoordinates.arrival.latitude) + padDeg;
    return `${minLon.toFixed(4)},${maxLat.toFixed(4)},${maxLon.toFixed(4)},${minLat.toFixed(4)}`;
  }
  async function geocodeNominatim(rawQuery, options = {}) {
    const q3 = rawQuery.trim();
    if (!q3) return [];
    const params = new URLSearchParams({
      q: q3,
      format: "jsonv2",
      addressdetails: "1",
      limit: "6"
    });
    if (options.countryCode && options.countryCode.length === 2) {
      params.set("countrycodes", options.countryCode);
    }
    if (options.viewbox) {
      params.set("viewbox", options.viewbox);
    }
    const fetchImpl = options.fetchFn ?? fetch;
    const res = await fetchImpl(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: {
        Accept: "application/json"
      }
    });
    if (!res.ok) {
      throw new Error(`Geocoder returned HTTP ${res.status}`);
    }
    const items = await res.json();
    const suggestions = [];
    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const display = item.display_name ?? item.name ?? q3;
      const parts = display.split(",").map((s3) => s3.trim());
      const mainText = item.name || parts[0] || display;
      const secondaryText = parts.slice(1, 4).join(", ");
      suggestions.push({
        id: `nom:${item.place_id ?? idx}`,
        address: secondaryText ? `${mainText}, ${secondaryText}` : mainText,
        mainText,
        secondaryText,
        precise: true,
        types: ["GEOCODER"],
        coordinates: { latitude: lat, longitude: lon }
      });
    }
    return suggestions;
  }

  // node_modules/preact/dist/preact.module.js
  var n;
  var l;
  var u;
  var t;
  var i;
  var r;
  var o;
  var e;
  var f;
  var c;
  var a;
  var s;
  var h;
  var p;
  var v;
  var y;
  var d = {};
  var w = [];
  var _ = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;
  var g = Array.isArray;
  function m(n2, l3) {
    for (var u4 in l3) n2[u4] = l3[u4];
    return n2;
  }
  function b(n2) {
    n2 && n2.parentNode && n2.parentNode.removeChild(n2);
  }
  function k(l3, u4, t3) {
    var i4, r3, o3, e3 = {};
    for (o3 in u4) "key" == o3 ? i4 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
    if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
    return x(l3, e3, i4, r3, null);
  }
  function x(n2, t3, i4, r3, o3) {
    var e3 = { type: n2, props: t3, key: i4, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
    return null == o3 && null != l.vnode && l.vnode(e3), e3;
  }
  function S(n2) {
    return n2.children;
  }
  function C(n2, l3) {
    this.props = n2, this.context = l3;
  }
  function $(n2, l3) {
    if (null == l3) return n2.__ ? $(n2.__, n2.__i + 1) : null;
    for (var u4; l3 < n2.__k.length; l3++) if (null != (u4 = n2.__k[l3]) && null != u4.__e) return u4.__e;
    return "function" == typeof n2.type ? $(n2) : null;
  }
  function I(n2) {
    if (n2.__P && n2.__d) {
      var u4 = n2.__v, t3 = u4.__e, i4 = [], r3 = [], o3 = m({}, u4);
      o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n2.__P, o3, u4, n2.__n, n2.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i4, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i4, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
    }
  }
  function P(n2) {
    if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l3) {
      if (null != l3 && null != l3.__e) return n2.__e = n2.__c.base = l3.__e;
    }), P(n2);
  }
  function A(n2) {
    (!n2.__d && (n2.__d = true) && i.push(n2) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
  }
  function H() {
    try {
      for (var n2, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n2 = i.shift(), l3 = i.length, I(n2);
    } finally {
      i.length = H.__r = 0;
    }
  }
  function L2(n2, l3, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h3, p3, v3, y3, _2, g2 = t3 && t3.__k || w, m3 = l3.length;
    for (f4 = T(u4, l3, g2, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h3 = -1 != p3.__i && g2[p3.__i] || d, p3.__i = s3, _2 = q(n2, p3, h3, i4, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h3.ref != p3.ref && (h3.ref && J(h3.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n2), h3.__e && (h3.__e = null)) : "function" == typeof p3.type && void 0 !== _2 ? f4 = _2 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
    return u4.__e = y3, f4;
  }
  function T(n2, l3, u4, t3, i4) {
    var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h3 = 0;
    for (n2.__k = new Array(i4), r3 = 0; r3 < i4; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i4 > a3 ? h3-- : i4 < a3 && h3++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h3-- : c3 == f4 + 1 ? h3++ : (c3 > f4 ? h3-- : h3++, o3.__u |= 4))) : n2.__k[r3] = null;
    if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
    return t3;
  }
  function j(n2, l3, u4) {
    var t3, i4;
    if ("function" == typeof n2.type) {
      for (t3 = n2.__k, i4 = 0; t3 && i4 < t3.length; i4++) t3[i4] && (t3[i4].__ = n2, l3 = j(t3[i4], l3, u4));
      return l3;
    }
    n2.__e != l3 && (l3 && n2.type && !l3.parentNode && (l3 = $(n2)), l3 = u4.insertBefore(n2.__e, l3 || null));
    do {
      l3 = l3 && l3.nextSibling;
    } while (null != l3 && 8 == l3.nodeType);
    return l3;
  }
  function O(n2, l3, u4, t3) {
    var i4, r3, o3, e3 = n2.key, f4 = n2.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
    if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
    if (t3 > (a3 ? 1 : 0)) {
      for (i4 = u4 - 1, r3 = u4 + 1; i4 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i4 >= 0 ? i4-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
    }
    return -1;
  }
  function z(n2, l3, u4) {
    "-" == l3[0] ? n2.setProperty(l3, null == u4 ? "" : u4) : n2[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
  }
  function N(n2, l3, u4, t3, i4) {
    var r3, o3;
    n: if ("style" == l3) if ("string" == typeof u4) n2.style.cssText = u4;
    else {
      if ("string" == typeof t3 && (n2.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n2.style, l3, "");
      if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n2.style, l3, u4[l3]);
    }
    else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n2 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n2.l || (n2.l = {}), n2.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n2.addEventListener(l3, r3 ? v : p, r3)) : n2.removeEventListener(l3, r3 ? v : p, r3);
    else {
      if ("http://www.w3.org/2000/svg" == i4) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n2) try {
        n2[l3] = null == u4 ? "" : u4;
        break n;
      } catch (n3) {
      }
      "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n2.removeAttribute(l3) : n2.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
    }
  }
  function V(n2) {
    return function(u4) {
      if (this.l) {
        var t3 = this.l[u4.type + n2];
        if (null == u4[c]) u4[c] = h++;
        else if (u4[c] < t3[a]) return;
        return t3(l.event ? l.event(u4) : u4);
      }
    };
  }
  function q(n2, u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h3, p3, v3, y3, d3, _2, k3, x2, M, I2, P2, A3, H2, T3, j3, F = u4.type;
    if (void 0 !== u4.constructor) return null;
    128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
    n: if ("function" == typeof F) {
      h3 = e3.length;
      try {
        if (x2 = u4.props, M = F.prototype && F.prototype.render, I2 = (s3 = F.contextType) && i4[s3.__c], P2 = s3 ? I2 ? I2.props.value : s3.__ : i4, t3.__c ? k3 = (p3 = u4.__c = t3.__c).__ = p3.__E : (M ? u4.__c = p3 = new F(x2, P2) : (u4.__c = p3 = new C(x2, P2), p3.constructor = F, p3.render = Q), I2 && I2.sub(p3), p3.state || (p3.state = {}), p3.__n = i4, v3 = p3.__d = true, p3.__h = [], p3._sb = []), M && null == p3.__s && (p3.__s = p3.state), M && null != F.getDerivedStateFromProps && (p3.__s == p3.state && (p3.__s = m({}, p3.__s)), m(p3.__s, F.getDerivedStateFromProps(x2, p3.__s))), y3 = p3.props, d3 = p3.state, p3.__v = u4, v3) M && null == F.getDerivedStateFromProps && null != p3.componentWillMount && p3.componentWillMount(), M && null != p3.componentDidMount && p3.__h.push(p3.componentDidMount);
        else {
          if (M && null == F.getDerivedStateFromProps && x2 !== y3 && null != p3.componentWillReceiveProps && p3.componentWillReceiveProps(x2, P2), u4.__v == t3.__v || !p3.__e && null != p3.shouldComponentUpdate && false === p3.shouldComponentUpdate(x2, p3.__s, P2)) {
            u4.__v != t3.__v && (p3.props = x2, p3.state = p3.__s, p3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n3) {
              n3 && (n3.__ = u4);
            }), w.push.apply(p3.__h, p3._sb), p3._sb = [], p3.__h.length && e3.push(p3), f4 = $(t3);
            break n;
          }
          null != p3.componentWillUpdate && p3.componentWillUpdate(x2, p3.__s, P2), M && null != p3.componentDidUpdate && p3.__h.push(function() {
            p3.componentDidUpdate(y3, d3, _2);
          });
        }
        if (p3.context = P2, p3.props = x2, p3.__P = n2, p3.__e = false, A3 = l.__r, H2 = 0, M) p3.state = p3.__s, p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
        else do {
          p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
        } while (p3.__d && ++H2 < 25);
        p3.state = p3.__s, null != p3.getChildContext && (i4 = m(m({}, i4), p3.getChildContext())), M && !v3 && null != p3.getSnapshotBeforeUpdate && (_2 = p3.getSnapshotBeforeUpdate(y3, d3)), T3 = null != s3 && s3.type === S && null == s3.key ? E(s3.props.children) : s3, f4 = L2(n2, g(T3) ? T3 : [T3], u4, t3, i4, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
      } catch (n3) {
        if (e3.length = h3, u4.__v = null, c3 || null != o3) {
          if (n3.then) {
            for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
            null != o3 && (o3[o3.indexOf(f4)] = null), u4.__e = f4;
          } else if (null != o3) for (j3 = o3.length; j3--; ) b(o3[j3]);
        } else u4.__e = t3.__e;
        null == u4.__k && (u4.__k = t3.__k || []), n3.then || B(u4), l.__e(n3, u4, t3);
      }
    } else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i4, r3, o3, e3, c3, a3);
    return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
  }
  function B(n2) {
    n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B));
  }
  function D(n2, u4, t3) {
    for (var i4 = 0; i4 < t3.length; i4++) J(t3[i4], t3[++i4], t3[++i4]);
    l.__c && l.__c(u4, n2), n2.some(function(u5) {
      try {
        n2 = u5.__h, u5.__h = [], n2.some(function(n3) {
          n3.call(u5);
        });
      } catch (n3) {
        l.__e(n3, u5.__v);
      }
    });
  }
  function E(n2) {
    return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m({}, n2);
  }
  function G(u4, t3, i4, r3, o3, e3, f4, c3, a3) {
    var s3, h3, p3, v3, y3, w3, _2, m3 = i4.props || d, k3 = t3.props, x2 = t3.type;
    if ("svg" == x2 ? o3 = "http://www.w3.org/2000/svg" : "math" == x2 ? o3 = "http://www.w3.org/1998/Math/MathML" : o3 || (o3 = "http://www.w3.org/1999/xhtml"), null != e3) {
      for (s3 = 0; s3 < e3.length; s3++) if ((y3 = e3[s3]) && "setAttribute" in y3 == !!x2 && (x2 ? y3.localName == x2 : 3 == y3.nodeType)) {
        u4 = y3, e3[s3] = null;
        break;
      }
    }
    if (null == u4) {
      if (null == x2) return document.createTextNode(k3);
      u4 = document.createElementNS(o3, x2, k3.is && k3), c3 && (l.__m && l.__m(t3, e3), c3 = false), e3 = null;
    }
    if (null == x2) m3 === k3 || c3 && u4.data == k3 || (u4.data = k3);
    else {
      if (e3 = "textarea" == x2 && null != k3.defaultValue ? null : e3 && n.call(u4.childNodes), !c3 && null != e3) for (m3 = {}, s3 = 0; s3 < u4.attributes.length; s3++) m3[(y3 = u4.attributes[s3]).name] = y3.value;
      for (s3 in m3) y3 = m3[s3], "dangerouslySetInnerHTML" == s3 ? p3 = y3 : "children" == s3 || s3 in k3 || "value" == s3 && "defaultValue" in k3 || "checked" == s3 && "defaultChecked" in k3 || N(u4, s3, null, y3, o3);
      for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h3 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _2 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
      if (h3) c3 || p3 && (h3.__html == p3.__html || h3.__html == u4.innerHTML) || (u4.innerHTML = h3.__html), t3.__k = [];
      else if (p3 && (u4.innerHTML = ""), L2("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i4, r3, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i4.__k && $(i4, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
      c3 && "textarea" != x2 || (s3 = "value", "progress" == x2 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x2 && !w3 || "option" == x2 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _2 && _2 != u4[s3] && N(u4, s3, _2, m3[s3], o3));
    }
    return u4;
  }
  function J(n2, u4, t3) {
    try {
      if ("function" == typeof n2) {
        var i4 = "function" == typeof n2.__u;
        i4 && n2.__u(), i4 && null == u4 || (n2.__u = n2(u4));
      } else n2.current = u4;
    } catch (n3) {
      l.__e(n3, t3);
    }
  }
  function K(n2, u4, t3) {
    var i4, r3;
    if (l.unmount && l.unmount(n2), (i4 = n2.ref) && (i4.current && i4.current != n2.__e || J(i4, null, u4)), null != (i4 = n2.__c)) {
      if (i4.componentWillUnmount) try {
        i4.componentWillUnmount();
      } catch (n3) {
        l.__e(n3, u4);
      }
      i4.base = i4.__P = i4.__n = null;
    }
    if (i4 = n2.__k) for (r3 = 0; r3 < i4.length; r3++) i4[r3] && K(i4[r3], u4, t3 || "function" != typeof n2.type);
    t3 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
  }
  function Q(n2, l3, u4) {
    return this.constructor(n2, u4);
  }
  function R(u4, t3, i4) {
    var r3, o3, e3, f4;
    t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i4) ? null : i4 && i4.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i4 || t3).__k = k(S, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i4 ? [i4] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i4 ? i4 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
  }
  n = w.slice, l = { __e: function(n2, l3, u4, t3) {
    for (var i4, r3, o3; l3 = l3.__; ) if ((i4 = l3.__c) && !i4.__) try {
      if ((r3 = i4.constructor) && null != r3.getDerivedStateFromError && (i4.setState(r3.getDerivedStateFromError(n2)), o3 = i4.__d), null != i4.componentDidCatch && (i4.componentDidCatch(n2, t3 || {}), o3 = i4.__d), o3) return i4.__E = i4;
    } catch (l4) {
      n2 = l4;
    }
    throw n2;
  } }, u = 0, t = function(n2) {
    return null != n2 && void 0 === n2.constructor;
  }, C.prototype.setState = function(n2, l3) {
    var u4;
    u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n2 && (n2 = n2(m({}, u4), this.props)), n2 && m(u4, n2), null != n2 && this.__v && (l3 && this._sb.push(l3), A(this));
  }, C.prototype.forceUpdate = function(n2) {
    this.__v && (this.__e = true, n2 && this.__h.push(n2), A(this));
  }, C.prototype.render = S, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = function(n2, l3) {
    return n2.__v.__b - l3.__v.__b;
  }, H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

  // css-raw:C:\Users\kaust\Documents\Projects\BetterBlaCar\node_modules\leaflet\dist\leaflet.css
  var leaflet_default = `/* required styles */\r
\r
.leaflet-pane,\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-tile-container,\r
.leaflet-pane > svg,\r
.leaflet-pane > canvas,\r
.leaflet-zoom-box,\r
.leaflet-image-layer,\r
.leaflet-layer {\r
	position: absolute;\r
	left: 0;\r
	top: 0;\r
	}\r
.leaflet-container {\r
	overflow: hidden;\r
	}\r
.leaflet-tile,\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	-webkit-user-select: none;\r
	   -moz-user-select: none;\r
	        user-select: none;\r
	  -webkit-user-drag: none;\r
	}\r
/* Prevents IE11 from highlighting tiles in blue */\r
.leaflet-tile::selection {\r
	background: transparent;\r
}\r
/* Safari renders non-retina tile on retina better with this, but Chrome is worse */\r
.leaflet-safari .leaflet-tile {\r
	image-rendering: -webkit-optimize-contrast;\r
	}\r
/* hack that prevents hw layers "stretching" when loading new tiles */\r
.leaflet-safari .leaflet-tile-container {\r
	width: 1600px;\r
	height: 1600px;\r
	-webkit-transform-origin: 0 0;\r
	}\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow {\r
	display: block;\r
	}\r
/* .leaflet-container svg: reset svg max-width decleration shipped in Joomla! (joomla.org) 3.x */\r
/* .leaflet-container img: map is broken in FF if you have max-width: 100% on tiles */\r
.leaflet-container .leaflet-overlay-pane svg {\r
	max-width: none !important;\r
	max-height: none !important;\r
	}\r
.leaflet-container .leaflet-marker-pane img,\r
.leaflet-container .leaflet-shadow-pane img,\r
.leaflet-container .leaflet-tile-pane img,\r
.leaflet-container img.leaflet-image-layer,\r
.leaflet-container .leaflet-tile {\r
	max-width: none !important;\r
	max-height: none !important;\r
	width: auto;\r
	padding: 0;\r
	}\r
\r
.leaflet-container img.leaflet-tile {\r
	/* See: https://bugs.chromium.org/p/chromium/issues/detail?id=600120 */\r
	mix-blend-mode: plus-lighter;\r
}\r
\r
.leaflet-container.leaflet-touch-zoom {\r
	-ms-touch-action: pan-x pan-y;\r
	touch-action: pan-x pan-y;\r
	}\r
.leaflet-container.leaflet-touch-drag {\r
	-ms-touch-action: pinch-zoom;\r
	/* Fallback for FF which doesn't support pinch-zoom */\r
	touch-action: none;\r
	touch-action: pinch-zoom;\r
}\r
.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom {\r
	-ms-touch-action: none;\r
	touch-action: none;\r
}\r
.leaflet-container {\r
	-webkit-tap-highlight-color: transparent;\r
}\r
.leaflet-container a {\r
	-webkit-tap-highlight-color: rgba(51, 181, 229, 0.4);\r
}\r
.leaflet-tile {\r
	filter: inherit;\r
	visibility: hidden;\r
	}\r
.leaflet-tile-loaded {\r
	visibility: inherit;\r
	}\r
.leaflet-zoom-box {\r
	width: 0;\r
	height: 0;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	z-index: 800;\r
	}\r
/* workaround for https://bugzilla.mozilla.org/show_bug.cgi?id=888319 */\r
.leaflet-overlay-pane svg {\r
	-moz-user-select: none;\r
	}\r
\r
.leaflet-pane         { z-index: 400; }\r
\r
.leaflet-tile-pane    { z-index: 200; }\r
.leaflet-overlay-pane { z-index: 400; }\r
.leaflet-shadow-pane  { z-index: 500; }\r
.leaflet-marker-pane  { z-index: 600; }\r
.leaflet-tooltip-pane   { z-index: 650; }\r
.leaflet-popup-pane   { z-index: 700; }\r
\r
.leaflet-map-pane canvas { z-index: 100; }\r
.leaflet-map-pane svg    { z-index: 200; }\r
\r
.leaflet-vml-shape {\r
	width: 1px;\r
	height: 1px;\r
	}\r
.lvml {\r
	behavior: url(#default#VML);\r
	display: inline-block;\r
	position: absolute;\r
	}\r
\r
\r
/* control positioning */\r
\r
.leaflet-control {\r
	position: relative;\r
	z-index: 800;\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
.leaflet-top,\r
.leaflet-bottom {\r
	position: absolute;\r
	z-index: 1000;\r
	pointer-events: none;\r
	}\r
.leaflet-top {\r
	top: 0;\r
	}\r
.leaflet-right {\r
	right: 0;\r
	}\r
.leaflet-bottom {\r
	bottom: 0;\r
	}\r
.leaflet-left {\r
	left: 0;\r
	}\r
.leaflet-control {\r
	float: left;\r
	clear: both;\r
	}\r
.leaflet-right .leaflet-control {\r
	float: right;\r
	}\r
.leaflet-top .leaflet-control {\r
	margin-top: 10px;\r
	}\r
.leaflet-bottom .leaflet-control {\r
	margin-bottom: 10px;\r
	}\r
.leaflet-left .leaflet-control {\r
	margin-left: 10px;\r
	}\r
.leaflet-right .leaflet-control {\r
	margin-right: 10px;\r
	}\r
\r
\r
/* zoom and fade animations */\r
\r
.leaflet-fade-anim .leaflet-popup {\r
	opacity: 0;\r
	-webkit-transition: opacity 0.2s linear;\r
	   -moz-transition: opacity 0.2s linear;\r
	        transition: opacity 0.2s linear;\r
	}\r
.leaflet-fade-anim .leaflet-map-pane .leaflet-popup {\r
	opacity: 1;\r
	}\r
.leaflet-zoom-animated {\r
	-webkit-transform-origin: 0 0;\r
	    -ms-transform-origin: 0 0;\r
	        transform-origin: 0 0;\r
	}\r
svg.leaflet-zoom-animated {\r
	will-change: transform;\r
}\r
\r
.leaflet-zoom-anim .leaflet-zoom-animated {\r
	-webkit-transition: -webkit-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	   -moz-transition:    -moz-transform 0.25s cubic-bezier(0,0,0.25,1);\r
	        transition:         transform 0.25s cubic-bezier(0,0,0.25,1);\r
	}\r
.leaflet-zoom-anim .leaflet-tile,\r
.leaflet-pan-anim .leaflet-tile {\r
	-webkit-transition: none;\r
	   -moz-transition: none;\r
	        transition: none;\r
	}\r
\r
.leaflet-zoom-anim .leaflet-zoom-hide {\r
	visibility: hidden;\r
	}\r
\r
\r
/* cursors */\r
\r
.leaflet-interactive {\r
	cursor: pointer;\r
	}\r
.leaflet-grab {\r
	cursor: -webkit-grab;\r
	cursor:    -moz-grab;\r
	cursor:         grab;\r
	}\r
.leaflet-crosshair,\r
.leaflet-crosshair .leaflet-interactive {\r
	cursor: crosshair;\r
	}\r
.leaflet-popup-pane,\r
.leaflet-control {\r
	cursor: auto;\r
	}\r
.leaflet-dragging .leaflet-grab,\r
.leaflet-dragging .leaflet-grab .leaflet-interactive,\r
.leaflet-dragging .leaflet-marker-draggable {\r
	cursor: move;\r
	cursor: -webkit-grabbing;\r
	cursor:    -moz-grabbing;\r
	cursor:         grabbing;\r
	}\r
\r
/* marker & overlays interactivity */\r
.leaflet-marker-icon,\r
.leaflet-marker-shadow,\r
.leaflet-image-layer,\r
.leaflet-pane > svg path,\r
.leaflet-tile-container {\r
	pointer-events: none;\r
	}\r
\r
.leaflet-marker-icon.leaflet-interactive,\r
.leaflet-image-layer.leaflet-interactive,\r
.leaflet-pane > svg path.leaflet-interactive,\r
svg.leaflet-image-layer.leaflet-interactive path {\r
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */\r
	pointer-events: auto;\r
	}\r
\r
/* visual tweaks */\r
\r
.leaflet-container {\r
	background: #ddd;\r
	outline-offset: 1px;\r
	}\r
.leaflet-container a {\r
	color: #0078A8;\r
	}\r
.leaflet-zoom-box {\r
	border: 2px dotted #38f;\r
	background: rgba(255,255,255,0.5);\r
	}\r
\r
\r
/* general typography */\r
.leaflet-container {\r
	font-family: "Helvetica Neue", Arial, Helvetica, sans-serif;\r
	font-size: 12px;\r
	font-size: 0.75rem;\r
	line-height: 1.5;\r
	}\r
\r
\r
/* general toolbar styles */\r
\r
.leaflet-bar {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.65);\r
	border-radius: 4px;\r
	}\r
.leaflet-bar a {\r
	background-color: #fff;\r
	border-bottom: 1px solid #ccc;\r
	width: 26px;\r
	height: 26px;\r
	line-height: 26px;\r
	display: block;\r
	text-align: center;\r
	text-decoration: none;\r
	color: black;\r
	}\r
.leaflet-bar a,\r
.leaflet-control-layers-toggle {\r
	background-position: 50% 50%;\r
	background-repeat: no-repeat;\r
	display: block;\r
	}\r
.leaflet-bar a:hover,\r
.leaflet-bar a:focus {\r
	background-color: #f4f4f4;\r
	}\r
.leaflet-bar a:first-child {\r
	border-top-left-radius: 4px;\r
	border-top-right-radius: 4px;\r
	}\r
.leaflet-bar a:last-child {\r
	border-bottom-left-radius: 4px;\r
	border-bottom-right-radius: 4px;\r
	border-bottom: none;\r
	}\r
.leaflet-bar a.leaflet-disabled {\r
	cursor: default;\r
	background-color: #f4f4f4;\r
	color: #bbb;\r
	}\r
\r
.leaflet-touch .leaflet-bar a {\r
	width: 30px;\r
	height: 30px;\r
	line-height: 30px;\r
	}\r
.leaflet-touch .leaflet-bar a:first-child {\r
	border-top-left-radius: 2px;\r
	border-top-right-radius: 2px;\r
	}\r
.leaflet-touch .leaflet-bar a:last-child {\r
	border-bottom-left-radius: 2px;\r
	border-bottom-right-radius: 2px;\r
	}\r
\r
/* zoom control */\r
\r
.leaflet-control-zoom-in,\r
.leaflet-control-zoom-out {\r
	font: bold 18px 'Lucida Console', Monaco, monospace;\r
	text-indent: 1px;\r
	}\r
\r
.leaflet-touch .leaflet-control-zoom-in, .leaflet-touch .leaflet-control-zoom-out  {\r
	font-size: 22px;\r
	}\r
\r
\r
/* layers control */\r
\r
.leaflet-control-layers {\r
	box-shadow: 0 1px 5px rgba(0,0,0,0.4);\r
	background: #fff;\r
	border-radius: 5px;\r
	}\r
.leaflet-control-layers-toggle {\r
	background-image: url(images/layers.png);\r
	width: 36px;\r
	height: 36px;\r
	}\r
.leaflet-retina .leaflet-control-layers-toggle {\r
	background-image: url(images/layers-2x.png);\r
	background-size: 26px 26px;\r
	}\r
.leaflet-touch .leaflet-control-layers-toggle {\r
	width: 44px;\r
	height: 44px;\r
	}\r
.leaflet-control-layers .leaflet-control-layers-list,\r
.leaflet-control-layers-expanded .leaflet-control-layers-toggle {\r
	display: none;\r
	}\r
.leaflet-control-layers-expanded .leaflet-control-layers-list {\r
	display: block;\r
	position: relative;\r
	}\r
.leaflet-control-layers-expanded {\r
	padding: 6px 10px 6px 6px;\r
	color: #333;\r
	background: #fff;\r
	}\r
.leaflet-control-layers-scrollbar {\r
	overflow-y: scroll;\r
	overflow-x: hidden;\r
	padding-right: 5px;\r
	}\r
.leaflet-control-layers-selector {\r
	margin-top: 2px;\r
	position: relative;\r
	top: 1px;\r
	}\r
.leaflet-control-layers label {\r
	display: block;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	}\r
.leaflet-control-layers-separator {\r
	height: 0;\r
	border-top: 1px solid #ddd;\r
	margin: 5px -10px 5px -6px;\r
	}\r
\r
/* Default icon URLs */\r
.leaflet-default-icon-path { /* used only in path-guessing heuristic, see L.Icon.Default */\r
	background-image: url(images/marker-icon.png);\r
	}\r
\r
\r
/* attribution and scale controls */\r
\r
.leaflet-container .leaflet-control-attribution {\r
	background: #fff;\r
	background: rgba(255, 255, 255, 0.8);\r
	margin: 0;\r
	}\r
.leaflet-control-attribution,\r
.leaflet-control-scale-line {\r
	padding: 0 5px;\r
	color: #333;\r
	line-height: 1.4;\r
	}\r
.leaflet-control-attribution a {\r
	text-decoration: none;\r
	}\r
.leaflet-control-attribution a:hover,\r
.leaflet-control-attribution a:focus {\r
	text-decoration: underline;\r
	}\r
.leaflet-attribution-flag {\r
	display: inline !important;\r
	vertical-align: baseline !important;\r
	width: 1em;\r
	height: 0.6669em;\r
	}\r
.leaflet-left .leaflet-control-scale {\r
	margin-left: 5px;\r
	}\r
.leaflet-bottom .leaflet-control-scale {\r
	margin-bottom: 5px;\r
	}\r
.leaflet-control-scale-line {\r
	border: 2px solid #777;\r
	border-top: none;\r
	line-height: 1.1;\r
	padding: 2px 5px 1px;\r
	white-space: nowrap;\r
	-moz-box-sizing: border-box;\r
	     box-sizing: border-box;\r
	background: rgba(255, 255, 255, 0.8);\r
	text-shadow: 1px 1px #fff;\r
	}\r
.leaflet-control-scale-line:not(:first-child) {\r
	border-top: 2px solid #777;\r
	border-bottom: none;\r
	margin-top: -2px;\r
	}\r
.leaflet-control-scale-line:not(:first-child):not(:last-child) {\r
	border-bottom: 2px solid #777;\r
	}\r
\r
.leaflet-touch .leaflet-control-attribution,\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	box-shadow: none;\r
	}\r
.leaflet-touch .leaflet-control-layers,\r
.leaflet-touch .leaflet-bar {\r
	border: 2px solid rgba(0,0,0,0.2);\r
	background-clip: padding-box;\r
	}\r
\r
\r
/* popup */\r
\r
.leaflet-popup {\r
	position: absolute;\r
	text-align: center;\r
	margin-bottom: 20px;\r
	}\r
.leaflet-popup-content-wrapper {\r
	padding: 1px;\r
	text-align: left;\r
	border-radius: 12px;\r
	}\r
.leaflet-popup-content {\r
	margin: 13px 24px 13px 20px;\r
	line-height: 1.3;\r
	font-size: 13px;\r
	font-size: 1.08333em;\r
	min-height: 1px;\r
	}\r
.leaflet-popup-content p {\r
	margin: 17px 0;\r
	margin: 1.3em 0;\r
	}\r
.leaflet-popup-tip-container {\r
	width: 40px;\r
	height: 20px;\r
	position: absolute;\r
	left: 50%;\r
	margin-top: -1px;\r
	margin-left: -20px;\r
	overflow: hidden;\r
	pointer-events: none;\r
	}\r
.leaflet-popup-tip {\r
	width: 17px;\r
	height: 17px;\r
	padding: 1px;\r
\r
	margin: -10px auto 0;\r
	pointer-events: auto;\r
\r
	-webkit-transform: rotate(45deg);\r
	   -moz-transform: rotate(45deg);\r
	    -ms-transform: rotate(45deg);\r
	        transform: rotate(45deg);\r
	}\r
.leaflet-popup-content-wrapper,\r
.leaflet-popup-tip {\r
	background: white;\r
	color: #333;\r
	box-shadow: 0 3px 14px rgba(0,0,0,0.4);\r
	}\r
.leaflet-container a.leaflet-popup-close-button {\r
	position: absolute;\r
	top: 0;\r
	right: 0;\r
	border: none;\r
	text-align: center;\r
	width: 24px;\r
	height: 24px;\r
	font: 16px/24px Tahoma, Verdana, sans-serif;\r
	color: #757575;\r
	text-decoration: none;\r
	background: transparent;\r
	}\r
.leaflet-container a.leaflet-popup-close-button:hover,\r
.leaflet-container a.leaflet-popup-close-button:focus {\r
	color: #585858;\r
	}\r
.leaflet-popup-scrolled {\r
	overflow: auto;\r
	}\r
\r
.leaflet-oldie .leaflet-popup-content-wrapper {\r
	-ms-zoom: 1;\r
	}\r
.leaflet-oldie .leaflet-popup-tip {\r
	width: 24px;\r
	margin: 0 auto;\r
\r
	-ms-filter: "progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678)";\r
	filter: progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678);\r
	}\r
\r
.leaflet-oldie .leaflet-control-zoom,\r
.leaflet-oldie .leaflet-control-layers,\r
.leaflet-oldie .leaflet-popup-content-wrapper,\r
.leaflet-oldie .leaflet-popup-tip {\r
	border: 1px solid #999;\r
	}\r
\r
\r
/* div icon */\r
\r
.leaflet-div-icon {\r
	background: #fff;\r
	border: 1px solid #666;\r
	}\r
\r
\r
/* Tooltip */\r
/* Base styles for the element that has a tooltip */\r
.leaflet-tooltip {\r
	position: absolute;\r
	padding: 6px;\r
	background-color: #fff;\r
	border: 1px solid #fff;\r
	border-radius: 3px;\r
	color: #222;\r
	white-space: nowrap;\r
	-webkit-user-select: none;\r
	-moz-user-select: none;\r
	-ms-user-select: none;\r
	user-select: none;\r
	pointer-events: none;\r
	box-shadow: 0 1px 3px rgba(0,0,0,0.4);\r
	}\r
.leaflet-tooltip.leaflet-interactive {\r
	cursor: pointer;\r
	pointer-events: auto;\r
	}\r
.leaflet-tooltip-top:before,\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	position: absolute;\r
	pointer-events: none;\r
	border: 6px solid transparent;\r
	background: transparent;\r
	content: "";\r
	}\r
\r
/* Directions */\r
\r
.leaflet-tooltip-bottom {\r
	margin-top: 6px;\r
}\r
.leaflet-tooltip-top {\r
	margin-top: -6px;\r
}\r
.leaflet-tooltip-bottom:before,\r
.leaflet-tooltip-top:before {\r
	left: 50%;\r
	margin-left: -6px;\r
	}\r
.leaflet-tooltip-top:before {\r
	bottom: 0;\r
	margin-bottom: -12px;\r
	border-top-color: #fff;\r
	}\r
.leaflet-tooltip-bottom:before {\r
	top: 0;\r
	margin-top: -12px;\r
	margin-left: -6px;\r
	border-bottom-color: #fff;\r
	}\r
.leaflet-tooltip-left {\r
	margin-left: -6px;\r
}\r
.leaflet-tooltip-right {\r
	margin-left: 6px;\r
}\r
.leaflet-tooltip-left:before,\r
.leaflet-tooltip-right:before {\r
	top: 50%;\r
	margin-top: -6px;\r
	}\r
.leaflet-tooltip-left:before {\r
	right: 0;\r
	margin-right: -12px;\r
	border-left-color: #fff;\r
	}\r
.leaflet-tooltip-right:before {\r
	left: 0;\r
	margin-left: -12px;\r
	border-right-color: #fff;\r
	}\r
\r
/* Printing */\r
\r
@media print {\r
	/* Prevent printers from removing background-images of controls. */\r
	.leaflet-control {\r
		-webkit-print-color-adjust: exact;\r
		print-color-adjust: exact;\r
		}\r
	}\r
`;

  // css-raw:C:\Users\kaust\Documents\Projects\BetterBlaCar\src\ui\styles.css
  var styles_default = ':host {\n  all: initial;\n  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Arial, sans-serif;\n  color: #0f172a;\n  box-sizing: border-box;\n  -webkit-tap-highlight-color: transparent;\n}\n\n*, *::before, *::after {\n  box-sizing: border-box;\n}\n\n.bbc-fab {\n  position: fixed;\n  right: 18px;\n  bottom: 18px;\n  z-index: 2147483000;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  background: #00aff5;\n  color: #ffffff;\n  border: none;\n  border-radius: 999px;\n  padding: 11px 18px;\n  font-size: 14px;\n  font-weight: 700;\n  cursor: pointer;\n  box-shadow: 0 8px 24px rgba(2, 132, 199, 0.35);\n  transition: transform 0.15s ease, background 0.15s ease;\n}\n\n.bbc-fab:hover {\n  background: #0284c7;\n  transform: translateY(-1px);\n}\n\n.bbc-overlay {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483001;\n  background: #f8fafc;\n  display: flex;\n  flex-direction: column;\n  height: 100dvh;\n  width: 100vw;\n  padding-top: var(--bbc-safe-top, 0px);\n  padding-right: var(--bbc-safe-right, 0px);\n  padding-bottom: var(--bbc-safe-bottom, 0px);\n  padding-left: var(--bbc-safe-left, 0px);\n  overflow: hidden;\n  overscroll-behavior: contain;\n}\n\n/* Header */\n.bbc-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 10px 14px;\n  background: #ffffff;\n  border-bottom: 1px solid #e2e8f0;\n  flex-shrink: 0;\n}\n\n.bbc-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n}\n\n.bbc-logo-dot {\n  width: 28px;\n  height: 28px;\n  border-radius: 8px;\n  background: linear-gradient(135deg, #00aff5, #0369a1);\n  color: #fff;\n  display: grid;\n  place-items: center;\n  font-weight: 800;\n  font-size: 13px;\n  flex-shrink: 0;\n}\n\n.bbc-route-title {\n  font-size: 14px;\n  font-weight: 700;\n  color: #0f172a;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.bbc-route-sub {\n  font-size: 12px;\n  color: #64748b;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.bbc-header-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-shrink: 0;\n}\n\n.bbc-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  border-radius: 8px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: #0f172a;\n  font-size: 13px;\n  font-weight: 600;\n  padding: 7px 12px;\n  min-height: 36px;\n  cursor: pointer;\n  text-decoration: none;\n  transition: background 0.12s ease, border-color 0.12s ease;\n}\n\n.bbc-btn:hover:not(:disabled) {\n  background: #f1f5f9;\n}\n\n.bbc-btn:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.bbc-btn-primary {\n  background: #00aff5;\n  border-color: #00aff5;\n  color: #ffffff;\n}\n\n.bbc-btn-primary:hover:not(:disabled) {\n  background: #0284c7;\n  border-color: #0284c7;\n}\n\n.bbc-btn-sm {\n  padding: 5px 10px;\n  min-height: 30px;\n  font-size: 12px;\n}\n\n.bbc-btn-xs {\n  padding: 3px 8px;\n  min-height: 26px;\n  font-size: 11px;\n}\n\n.bbc-btn-route-ready {\n  border-color: #bbf7d0;\n  background: #f0fdf4;\n  color: #166534;\n}\n\n/* Header Popover & Status Banners */\n.bbc-info-btn {\n  gap: 5px;\n}\n\n.bbc-status-dot {\n  display: inline-block;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n}\n\n.bbc-dot-green {\n  background: #16a34a;\n}\n\n.bbc-dot-amber {\n  background: #d97706;\n}\n\n.bbc-dot-red {\n  background: #dc2626;\n}\n\n.bbc-dot-blue {\n  background: #0284c7;\n}\n\n.bbc-info-popover {\n  position: fixed;\n  z-index: 2147483002;\n  width: 300px;\n  max-width: calc(100vw - 20px);\n  max-height: calc(100dvh - 80px);\n  overflow-y: auto;\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 10px;\n  padding: 10px 12px;\n  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);\n}\n\n.bbc-icon-close {\n  border: none;\n  background: transparent;\n  color: #64748b;\n  cursor: pointer;\n  font-size: 13px;\n  padding: 2px 4px;\n}\n\n.bbc-alert-bar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n  padding: 7px 14px;\n  background: #fee2e2;\n  color: #991b1b;\n  font-size: 12px;\n  font-weight: 600;\n  border-bottom: 1px solid #fecaca;\n}\n\n.bbc-status-bar {\n  padding: 6px 14px;\n  background: #eff6ff;\n  color: #1e40af;\n  font-size: 12px;\n  border-bottom: 1px solid #bfdbfe;\n}\n\n.bbc-loading-banner {\n  padding: 7px 10px;\n  border-radius: 8px;\n  background: #eff6ff;\n  color: #1e40af;\n  font-size: 12px;\n  font-weight: 600;\n  border: 1px solid #bfdbfe;\n}\n\n/* Diagnostics Bar */\n.bbc-diag {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 6px 14px;\n  background: #f1f5f9;\n  border-bottom: 1px solid #e2e8f0;\n  font-size: 12px;\n  color: #334155;\n  flex-shrink: 0;\n}\n\n.bbc-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 9px;\n  border-radius: 999px;\n  font-weight: 600;\n  font-size: 11px;\n}\n\n.bbc-pill-green {\n  background: #dcfce7;\n  color: #166534;\n}\n\n.bbc-pill-amber {\n  background: #fef3c7;\n  color: #92400e;\n}\n\n.bbc-pill-red {\n  background: #fee2e2;\n  color: #991b1b;\n}\n\n.bbc-pill-blue {\n  background: #e0f2fe;\n  color: #075985;\n}\n\n/* Mobile Tab Switcher & Summary */\n.bbc-mobile-tabs {\n  display: none;\n  padding: 6px 12px;\n  background: #ffffff;\n  border-bottom: 1px solid #e2e8f0;\n  gap: 6px;\n  flex-shrink: 0;\n}\n\n.bbc-mobile-summary {\n  display: none;\n  padding: 4px 12px;\n  background: #f1f5f9;\n  border-bottom: 1px solid #e2e8f0;\n  font-size: 11px;\n  font-weight: 600;\n  color: #475569;\n  flex-shrink: 0;\n}\n\n.bbc-mobile-map-card {\n  position: absolute;\n  bottom: 52px;\n  left: 8px;\n  right: 8px;\n  z-index: 600;\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 10px;\n  padding: 9px 11px;\n  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.22);\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.bbc-mobile-map-head {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n}\n\n.bbc-mobile-map-times {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  font-size: 13px;\n  font-weight: 700;\n  color: #0f172a;\n}\n\n.bbc-mobile-map-dur {\n  font-size: 11px;\n  font-weight: 500;\n  color: #64748b;\n}\n\n.bbc-mobile-map-foot {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n  padding-top: 5px;\n  border-top: 1px solid #f1f5f9;\n}\n\n.bbc-mobile-map-driver {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  font-size: 11px;\n  font-weight: 600;\n  color: #475569;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.bbc-mobile-map-route-tag {\n  font-size: 10px;\n  font-weight: 700;\n  color: #0369a1;\n  flex-shrink: 0;\n}\n\n.bbc-mobile-map-route-tag.is-ready {\n  color: #166534;\n}\n\n@media (min-width: 768px) {\n  .bbc-mobile-map-card {\n    display: none;\n  }\n}\n\n.bbc-tab-btn {\n  flex: 1;\n  min-height: 36px;\n  border-radius: 8px;\n  border: 1px solid #cbd5e1;\n  background: #f8fafc;\n  font-size: 13px;\n  font-weight: 600;\n  color: #334155;\n  cursor: pointer;\n}\n\n.bbc-tab-btn.active {\n  background: #00aff5;\n  border-color: #00aff5;\n  color: #ffffff;\n}\n\n/* Main Workspace Layout */\n.bbc-main {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 300px 410px 1fr;\n  grid-template-rows: 1fr;\n  overflow: hidden;\n}\n\n.bbc-pane {\n  min-height: 0;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  background: #ffffff;\n}\n\n.bbc-filters-pane {\n  border-right: 1px solid #e2e8f0;\n  padding: 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n}\n\n.bbc-list-pane {\n  border-right: 1px solid #e2e8f0;\n  background: #f8fafc;\n  padding: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.bbc-map-pane {\n  position: relative;\n  min-height: 0;\n  overflow: hidden;\n  background: #e2e8f0;\n}\n\n.bbc-map-container {\n  width: 100%;\n  height: 100%;\n  min-height: 280px;\n}\n\n.bbc-map-toolbar {\n  position: absolute;\n  top: 10px;\n  left: 54px;\n  right: 10px;\n  z-index: 500;\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  pointer-events: none;\n}\n\n.bbc-map-toolbar > * {\n  pointer-events: auto;\n}\n\n.bbc-map-legend {\n  position: absolute;\n  bottom: 12px;\n  left: 12px;\n  z-index: 500;\n  background: rgba(255, 255, 255, 0.94);\n  border: 1px solid #cbd5e1;\n  border-radius: 8px;\n  padding: 6px 10px;\n  font-size: 11px;\n  color: #334155;\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);\n}\n\n.bbc-dot {\n  display: inline-block;\n  width: 9px;\n  height: 9px;\n  border-radius: 50%;\n  margin-right: 4px;\n}\n\n/* Filter Sections */\n.bbc-section {\n  background: #f8fafc;\n  border: 1px solid #e2e8f0;\n  border-radius: 10px;\n  padding: 11px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n}\n\n.bbc-section-title {\n  font-size: 12px;\n  font-weight: 700;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  color: #475569;\n}\n\n.bbc-slider-row {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.bbc-slider-label {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  font-size: 13px;\n  font-weight: 600;\n}\n\n.bbc-dist-readout {\n  font-size: 12px;\n  font-weight: 700;\n  color: #0369a1;\n}\n\n.bbc-dist-readout.is-any {\n  color: #0f766e;\n}\n\n.bbc-stop-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 6px 8px;\n  border-radius: 8px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n}\n\n.bbc-stop-meta {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  min-width: 0;\n  font-size: 12px;\n}\n\n.bbc-stop-label {\n  font-weight: 700;\n  color: #334155;\n  flex-shrink: 0;\n}\n\n.bbc-stop-name {\n  color: #0f172a;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.bbc-stop-actions {\n  display: flex;\n  gap: 4px;\n  flex-shrink: 0;\n}\n\n.bbc-more-toggle {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  width: 100%;\n  padding: 6px 8px;\n  border-radius: 8px;\n  border: 1px solid #e2e8f0;\n  background: #ffffff;\n  font-size: 12px;\n  font-weight: 600;\n  color: #334155;\n  cursor: pointer;\n}\n\n.bbc-more-toggle:hover {\n  background: #f1f5f9;\n}\n\n.bbc-more-body {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 8px;\n  border-radius: 8px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n}\n\n.bbc-range {\n  width: 100%;\n  accent-color: #00aff5;\n  cursor: pointer;\n}\n\n.bbc-select,\n.bbc-input {\n  width: 100%;\n  min-height: 36px;\n  padding: 6px 9px;\n  border-radius: 8px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: #0f172a;\n  font-size: 13px;\n}\n\n.bbc-check-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 13px;\n  cursor: pointer;\n  min-height: 28px;\n}\n\n.bbc-chip-group {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n\n.bbc-chip {\n  padding: 5px 9px;\n  border-radius: 999px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  font-size: 12px;\n  font-weight: 600;\n  color: #334155;\n  cursor: pointer;\n}\n\n.bbc-chip.active {\n  background: #0ea5e9;\n  border-color: #0ea5e9;\n  color: #ffffff;\n}\n\n.bbc-chip-compact {\n  padding: 4px 8px;\n  font-size: 11px;\n}\n\n.bbc-input-sm {\n  min-height: 30px;\n  padding: 4px 8px;\n  font-size: 12px;\n}\n\n.bbc-area-block {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.bbc-area-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  font-size: 12px;\n  font-weight: 600;\n  color: #334155;\n}\n\n.bbc-link-btn {\n  border: none;\n  background: transparent;\n  padding: 0;\n  color: #0284c7;\n  font-size: 11px;\n  font-weight: 600;\n  cursor: pointer;\n}\n\n.bbc-link-btn:hover:not(:disabled) {\n  text-decoration: underline;\n}\n\n.bbc-address-hint {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 6px;\n  font-size: 11px;\n  color: #64748b;\n  line-height: 1.35;\n}\n\n.bbc-loaded-address {\n  font-size: 11px;\n  color: #475569;\n  padding-left: 12px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.bbc-suggestions {\n  list-style: none;\n  margin: 4px 0 0;\n  padding: 0;\n  border: 1px solid #cbd5e1;\n  border-radius: 8px;\n  background: #ffffff;\n  max-height: 180px;\n  overflow-y: auto;\n}\n\n.bbc-suggestion-item {\n  padding: 7px 9px;\n  font-size: 12px;\n  cursor: pointer;\n  border-bottom: 1px solid #f1f5f9;\n}\n\n.bbc-suggestion-item:hover {\n  background: #e0f2fe;\n}\n\n/* Trip Cards */\n.bbc-card {\n  background: #ffffff;\n  border: 1.5px solid #e2e8f0;\n  border-radius: 12px;\n  padding: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  cursor: pointer;\n  transition: border-color 0.12s ease, box-shadow 0.12s ease;\n}\n\n.bbc-card:hover {\n  border-color: #38bdf8;\n}\n\n.bbc-card.selected {\n  border-color: #0284c7;\n  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.15);\n}\n\n.bbc-card-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 10px;\n}\n\n.bbc-time-line {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  flex-wrap: wrap;\n}\n\n.bbc-times {\n  font-size: 15px;\n  font-weight: 700;\n  color: #0f172a;\n}\n\n.bbc-duration-track {\n  font-size: 11px;\n  color: #64748b;\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.bbc-price {\n  font-size: 16px;\n  font-weight: 800;\n  color: #0f172a;\n  white-space: nowrap;\n}\n\n.bbc-endpoints {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  font-size: 12px;\n  color: #334155;\n}\n\n.bbc-ep-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.bbc-ep-name {\n  font-weight: 600;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.bbc-dist-badge {\n  flex-shrink: 0;\n  padding: 2px 7px;\n  border-radius: 6px;\n  font-size: 11px;\n  font-weight: 700;\n}\n\n.bbc-dist-origin {\n  background: #dcfce7;\n  color: #166534;\n}\n\n.bbc-dist-dest {\n  background: #dbeafe;\n  color: #1e40af;\n}\n\n.bbc-dist-corridor {\n  background: #ede9fe;\n  color: #5b21b6;\n}\n\n.bbc-card-footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding-top: 6px;\n  border-top: 1px solid #f1f5f9;\n}\n\n.bbc-driver {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  font-size: 12px;\n  font-weight: 600;\n  color: #334155;\n}\n\n.bbc-amenity-icons {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11px;\n  flex-shrink: 0;\n}\n\n.bbc-corridor-strip {\n  margin-top: 2px;\n  padding: 5px 8px;\n  border-radius: 7px;\n  background: #f5f3ff;\n  border: 1px solid #ddd6fe;\n  color: #5b21b6;\n  font-size: 11px;\n  font-weight: 600;\n  line-height: 1.35;\n}\n\n.bbc-card-preview {\n  border-style: dashed;\n  border-color: #93c5fd;\n  background: #f8fafc;\n}\n\n.bbc-preview-note {\n  margin-top: 2px;\n  font-size: 11px;\n  color: #475569;\n  line-height: 1.35;\n}\n\n.bbc-preview-header {\n  padding: 6px 10px;\n  border-radius: 8px;\n  background: #e0f2fe;\n  color: #075985;\n  font-size: 11px;\n  font-weight: 700;\n}\n\n.bbc-onroute-card {\n  background: #ffffff;\n  border: 1.5px solid #bae6fd;\n  border-radius: 12px;\n  padding: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.bbc-avatar {\n  width: 24px;\n  height: 24px;\n  border-radius: 50%;\n  object-fit: cover;\n  background: #e2e8f0;\n  flex-shrink: 0;\n}\n\n.bbc-card-actions {\n  display: flex;\n  gap: 6px;\n  flex-shrink: 0;\n}\n\n.bbc-empty {\n  text-align: center;\n  padding: 28px 16px;\n  color: #475569;\n  font-size: 13px;\n  background: #ffffff;\n  border-radius: 12px;\n  border: 1px dashed #cbd5e1;\n}\n\n/* Tablet breakpoint */\n@media (max-width: 1080px) {\n  .bbc-main {\n    grid-template-columns: 270px 1fr;\n    grid-template-rows: 42vh 1fr;\n  }\n  .bbc-filters-pane {\n    grid-row: 1 / 3;\n  }\n  .bbc-map-pane {\n    grid-column: 2;\n    grid-row: 1;\n    border-bottom: 1px solid #e2e8f0;\n  }\n  .bbc-list-pane {\n    grid-column: 2;\n    grid-row: 2;\n    border-right: none;\n  }\n}\n\n/* Mobile breakpoint */\n@media (max-width: 767px) {\n  .bbc-header {\n    padding: 8px 10px;\n    flex-wrap: wrap;\n    gap: 6px;\n  }\n  .bbc-brand {\n    width: 100%;\n  }\n  .bbc-header-actions {\n    width: 100%;\n    max-width: 100%;\n    flex-shrink: 1;\n    flex-wrap: wrap;\n    gap: 6px;\n  }\n  .bbc-map-legend {\n    bottom: 22px;\n    left: 8px;\n    padding: 4px 8px;\n    gap: 8px;\n    font-size: 10px;\n  }\n  .bbc-mobile-tabs {\n    display: flex;\n  }\n  .bbc-mobile-summary {\n    display: block;\n  }\n  .bbc-main {\n    display: block;\n    position: relative;\n  }\n  .bbc-pane,\n  .bbc-map-pane {\n    height: 100%;\n    width: 100%;\n    border-right: none;\n    border-bottom: none;\n  }\n  .bbc-hidden-mobile {\n    display: none !important;\n  }\n  .bbc-fab {\n    right: 12px;\n    bottom: 12px;\n    padding: 10px 14px;\n    font-size: 13px;\n  }\n}\n\n/* Android App Custom Search Home */\n.bbc-sh-root {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483001;\n  background: #f1f5f9;\n  display: flex;\n  flex-direction: column;\n  height: 100dvh;\n  width: 100vw;\n  padding-top: var(--bbc-safe-top, 0px);\n  padding-right: var(--bbc-safe-right, 0px);\n  padding-bottom: var(--bbc-safe-bottom, 0px);\n  padding-left: var(--bbc-safe-left, 0px);\n  overflow: hidden;\n  overscroll-behavior: contain;\n}\n\n.bbc-sh-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 12px 14px;\n  background: #ffffff;\n  border-bottom: 1px solid #e2e8f0;\n  flex-shrink: 0;\n}\n\n.bbc-sh-scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 14px 12px 28px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  max-width: 560px;\n  width: 100%;\n  margin: 0 auto;\n}\n\n.bbc-sh-card {\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  border-radius: 14px;\n  padding: 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 11px;\n  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);\n}\n\n.bbc-sh-compact {\n  padding: 10px 12px;\n}\n\n.bbc-sh-title {\n  font-size: 18px;\n  font-weight: 800;\n  color: #0f172a;\n  letter-spacing: -0.01em;\n}\n\n.bbc-sh-stops {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.bbc-sh-field {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  position: relative;\n}\n\n.bbc-sh-field-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.bbc-sh-label {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 12px;\n  font-weight: 700;\n  color: #334155;\n}\n\n.bbc-sh-star {\n  border: 1px solid #cbd5e1;\n  background: #f8fafc;\n  color: #475569;\n  font-size: 11px;\n  font-weight: 600;\n  border-radius: 999px;\n  padding: 2px 9px;\n  cursor: pointer;\n}\n\n.bbc-sh-star.active {\n  background: #fef3c7;\n  border-color: #fcd34d;\n  color: #92400e;\n}\n\n.bbc-sh-input-row {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.bbc-sh-input {\n  min-height: 44px;\n  font-size: 14px;\n  padding: 8px 11px;\n}\n\n.bbc-sh-clear {\n  min-height: 44px;\n  min-width: 40px;\n  flex-shrink: 0;\n}\n\n.bbc-sh-swap-row {\n  display: flex;\n  justify-content: flex-end;\n  margin: -2px 0;\n}\n\n.bbc-sh-swap-btn {\n  background: #f8fafc;\n}\n\n.bbc-sh-selected-hint {\n  font-size: 11px;\n  color: #166534;\n  font-weight: 600;\n}\n\n.bbc-sh-status {\n  font-size: 11px;\n  color: #0369a1;\n}\n\n.bbc-sh-error {\n  font-size: 11px;\n  color: #b91c1c;\n}\n\n.bbc-sh-suggestions {\n  max-height: 220px;\n  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.1);\n}\n\n.bbc-sh-suggestion-item {\n  padding: 10px 11px;\n  font-size: 13px;\n}\n\n.bbc-sh-meta-grid {\n  display: grid;\n  grid-template-columns: 1fr auto;\n  gap: 10px;\n  align-items: start;\n}\n\n.bbc-sh-stepper {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  background: #f8fafc;\n  border: 1px solid #cbd5e1;\n  border-radius: 10px;\n  padding: 4px;\n  min-height: 44px;\n}\n\n.bbc-sh-step-btn {\n  min-width: 34px;\n  min-height: 34px;\n  font-size: 16px;\n  font-weight: 700;\n  padding: 0;\n}\n\n.bbc-sh-seat-val {\n  min-width: 18px;\n  text-align: center;\n  font-size: 15px;\n  font-weight: 800;\n  color: #0f172a;\n}\n\n.bbc-sh-submit {\n  min-height: 46px;\n  font-size: 15px;\n  font-weight: 700;\n  border-radius: 10px;\n  width: 100%;\n}\n\n.bbc-sh-hint {\n  font-size: 11px;\n  color: #64748b;\n  text-align: center;\n}\n\n.bbc-sh-recent-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.bbc-sh-recent-row {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  border: 1px solid #e2e8f0;\n  border-radius: 10px;\n  background: #f8fafc;\n  padding: 4px 6px 4px 10px;\n}\n\n.bbc-sh-recent-btn {\n  flex: 1;\n  min-width: 0;\n  text-align: left;\n  border: none;\n  background: transparent;\n  padding: 6px 2px;\n  cursor: pointer;\n}\n\n.bbc-sh-recent-route {\n  font-size: 13px;\n  font-weight: 700;\n  color: #0f172a;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.bbc-sh-recent-sub {\n  font-size: 11px;\n  color: #64748b;\n}\n\n.bbc-sh-alert {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 11px 12px;\n  border-radius: 12px;\n  background: #fee2e2;\n  border: 1px solid #fecaca;\n  color: #991b1b;\n  font-size: 12px;\n  font-weight: 600;\n}\n\n.bbc-sh-footer {\n  text-align: center;\n  font-size: 11px;\n  color: #64748b;\n  line-height: 1.45;\n  padding: 2px 6px 10px;\n}\n';

  // src/core/geo.ts
  var EARTH_RADIUS_KM = 6371.0088;
  var DEG_TO_RAD = Math.PI / 180;
  function haversineKm(a3, b2) {
    const lat1 = a3.latitude * DEG_TO_RAD;
    const lat2 = b2.latitude * DEG_TO_RAD;
    const dLat = (b2.latitude - a3.latitude) * DEG_TO_RAD;
    const dLon = (b2.longitude - a3.longitude) * DEG_TO_RAD;
    const sinLat = Math.sin(dLat / 2);
    const sinLon = Math.sin(dLon / 2);
    const h3 = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h3)));
  }
  function decodePolyline(encoded, precision = 5) {
    const coords = [];
    if (!encoded) return coords;
    const factor = Math.pow(10, precision);
    let index = 0;
    let lat = 0;
    let lng = 0;
    while (index < encoded.length) {
      let shift = 0;
      let result = 0;
      let byte;
      do {
        if (index >= encoded.length) break;
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 31) << shift;
        shift += 5;
      } while (byte >= 32);
      const dLat = result & 1 ? ~(result >> 1) : result >> 1;
      lat += dLat;
      shift = 0;
      result = 0;
      do {
        if (index >= encoded.length) break;
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 31) << shift;
        shift += 5;
      } while (byte >= 32);
      const dLng = result & 1 ? ~(result >> 1) : result >> 1;
      lng += dLng;
      coords.push({
        latitude: lat / factor,
        longitude: lng / factor
      });
    }
    return coords;
  }
  function decodePolylineSteps(steps) {
    const combined = [];
    for (const step of steps) {
      const pts = decodePolyline(step);
      for (const pt of pts) {
        const last = combined[combined.length - 1];
        if (!last || Math.abs(last.latitude - pt.latitude) > 1e-6 || Math.abs(last.longitude - pt.longitude) > 1e-6) {
          combined.push(pt);
        }
      }
    }
    return combined;
  }
  function projectPointOntoSegment(point, start, end) {
    const meanLatRad = (start.latitude + end.latitude + point.latitude) / 3 * DEG_TO_RAD;
    const kmPerDegLat = EARTH_RADIUS_KM * DEG_TO_RAD;
    const kmPerDegLon = kmPerDegLat * Math.cos(meanLatRad);
    const px = (point.longitude - start.longitude) * kmPerDegLon;
    const py = (point.latitude - start.latitude) * kmPerDegLat;
    const dx = (end.longitude - start.longitude) * kmPerDegLon;
    const dy = (end.latitude - start.latitude) * kmPerDegLat;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-12) {
      return { perpKm: Math.hypot(px, py), t: 0 };
    }
    const t3 = (px * dx + py * dy) / lenSq;
    const clampedT = Math.max(0, Math.min(1, t3));
    return {
      perpKm: Math.hypot(px - clampedT * dx, py - clampedT * dy),
      t: t3
    };
  }
  function pointToSegmentDistanceKm(point, start, end) {
    return projectPointOntoSegment(point, start, end).perpKm;
  }
  function computeForwardDetour(origin, destination, tripStart, tripEnd) {
    const pickProj = projectPointOntoSegment(origin, tripStart, tripEnd);
    const dropProj = projectPointOntoSegment(destination, tripStart, tripEnd);
    const directDriverKm = haversineKm(tripStart, tripEnd);
    const viaUserKm = haversineKm(tripStart, origin) + haversineKm(origin, destination) + haversineKm(destination, tripEnd);
    return {
      totalDetourKm: Math.max(0, viaUserKm - directDriverKm),
      tPickup: pickProj.t,
      tDropoff: dropProj.t,
      isForwardOrder: pickProj.t <= dropProj.t
    };
  }
  function minDistanceToPolyline(point, path) {
    if (path.length === 0) {
      return { distanceKm: Number.POSITIVE_INFINITY, segmentIndex: -1 };
    }
    if (path.length === 1) {
      return { distanceKm: haversineKm(point, path[0]), segmentIndex: 0 };
    }
    let bestDist = Number.POSITIVE_INFINITY;
    let bestIdx = 0;
    for (let i4 = 0; i4 < path.length - 1; i4++) {
      const d3 = pointToSegmentDistanceKm(point, path[i4], path[i4 + 1]);
      if (d3 < bestDist) {
        bestDist = d3;
        bestIdx = i4;
      }
    }
    return { distanceKm: bestDist, segmentIndex: bestIdx };
  }
  function evaluateCorridorMatch(origin, destination, path) {
    if (path.length === 0) {
      return {
        pickupKm: Number.POSITIVE_INFINITY,
        dropoffKm: Number.POSITIVE_INFINITY,
        forward: false
      };
    }
    const origMatch = minDistanceToPolyline(origin, path);
    const destMatch = minDistanceToPolyline(destination, path);
    return {
      pickupKm: origMatch.distanceKm,
      dropoffKm: destMatch.distanceKm,
      forward: origMatch.segmentIndex <= destMatch.segmentIndex
    };
  }
  function formatDistanceKm(km) {
    if (!Number.isFinite(km)) return "\u2014";
    if (km < 1) return `${Math.round(km * 1e3)} m`;
    return `${km.toFixed(1)} km`;
  }
  function formatRadiusLimit(km) {
    return km === null ? "Any (\u221E)" : `\u2264 ${km} km`;
  }

  // src/core/adapters/blablacar-parser.ts
  function asRecord(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val) ? val : null;
  }
  function asArray(val) {
    return Array.isArray(val) ? val : [];
  }
  function asString(val) {
    return typeof val === "string" ? val : void 0;
  }
  function asNumber(val) {
    if (typeof val === "number" && Number.isFinite(val)) return val;
    if (typeof val === "string" && val.trim() !== "") {
      const n2 = Number(val);
      return Number.isFinite(n2) ? n2 : null;
    }
    return null;
  }
  function parseCoordinates(raw) {
    const rec = asRecord(raw);
    if (!rec) return null;
    const lat = asNumber(rec.latitude ?? rec.lat);
    const lng = asNumber(rec.longitude ?? rec.lng ?? rec.lon);
    if (lat === null || lng === null) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { latitude: lat, longitude: lng };
  }
  function parseDurationMinutes(label) {
    if (!label) return null;
    const match = /(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(\d+)?/i.exec(label.trim());
    if (!match) return null;
    const days = match[1] ? parseInt(match[1], 10) : 0;
    const hours = match[2] ? parseInt(match[2], 10) : 0;
    const mins = match[3] ? parseInt(match[3], 10) : 0;
    const total = days * 1440 + hours * 60 + mins;
    return total > 0 ? total : null;
  }
  function parsePrice(rawPrice) {
    const rec = asRecord(rawPrice);
    if (!rec) return { amount: null, formatted: "Full", isFull: true };
    const tokens = asArray(rec.tokenized_price ?? rec.tokenizedPrice);
    if (tokens.length === 0) {
      const label = asString(rec.label) ?? asString(rec.prefix) ?? "";
      const isFull = /full/i.test(label) || label === "";
      return { amount: null, formatted: label || "Full", isFull };
    }
    let currency = "";
    let intPart = "";
    let fracPart = "";
    for (const tok of tokens) {
      const t3 = asRecord(tok);
      if (!t3) continue;
      const type = asString(t3.token_type ?? t3.type);
      const val = asString(t3.token ?? t3.value) ?? "";
      if (type === "CURRENCY") currency += val;
      else if (type === "INTEGER") intPart += val;
      else if (type === "FRACTION") fracPart += val;
    }
    const numericClean = `${intPart}${fracPart}`.replace(/[^\d.]/g, "");
    const amount = numericClean ? Number(numericClean) : null;
    const formatted = `${currency}${intPart}${fracPart}`.trim() || "\u2014";
    return {
      amount: amount !== null && Number.isFinite(amount) ? amount : null,
      formatted,
      isFull: false
    };
  }
  function parseDriver(rawProvider) {
    const provider = asRecord(rawProvider);
    const profiles = asArray(provider?.profiles);
    const firstProfile = asRecord(profiles[0]);
    const driverObj = asRecord(firstProfile?.driver) ?? firstProfile;
    const name = asString(driverObj?.name) ?? asString(driverObj?.display_name) ?? "Driver";
    const rating = asNumber(driverObj?.rating);
    const avatarUrl = asString(driverObj?.avatar);
    const statusObj = asRecord(driverObj?.status);
    const verified = Boolean(statusObj?.verified);
    const superDriver = Boolean(statusObj?.super_driver ?? statusObj?.superDriver);
    return { name, rating, avatarUrl, verified, superDriver };
  }
  function parseEndpoint(rawEp) {
    const ep = asRecord(rawEp);
    if (!ep) return null;
    const coords = parseCoordinates(ep.coordinates);
    if (!coords) return null;
    const location = asString(ep.primary_location ?? ep.primaryLocation) ?? asString(asRecord(ep.address)?.primary) ?? "Unknown";
    const secondaryLocation = asString(ep.secondary_location ?? ep.secondaryLocation) ?? asString(asRecord(ep.address)?.secondary);
    const time = asString(ep.time) ?? "--:--";
    return { location, secondaryLocation, time, coordinates: coords };
  }
  function buildTripUrl(tripId, source, context, originHost = "https://www.blablacar.in") {
    const params = new URLSearchParams();
    params.set("source", source || "CARPOOLING");
    params.set("id", tripId);
    if (context?.requestedSeats) {
      params.set("requested_seats", String(context.requestedSeats));
    }
    if (context?.searchUuid) {
      params.set("search_uuid", context.searchUuid);
    }
    if (context?.searchFlowUuid) {
      params.set("search_flow_uuid", context.searchFlowUuid);
    }
    params.set("search_origin", "SEARCH");
    return `${originHost}/trip?${params.toString()}`;
  }
  function parseTripItem(raw, fromSource, context, originHost = "https://www.blablacar.in") {
    const item = asRecord(raw);
    if (!item) return null;
    const itemType = asString(item.type);
    if (itemType && itemType !== "TRIP") return null;
    const mm = asRecord(item.multimodal_id ?? item.multimodalId);
    const id = asString(mm?.id);
    if (!id) return null;
    const source = asString(mm?.source) ?? "CARPOOLING";
    const travel = asRecord(item.travel_details ?? item.travelDetails);
    const itinerary = asRecord(travel?.itinerary);
    const dep = parseEndpoint(itinerary?.departure);
    const arr = parseEndpoint(itinerary?.arrival);
    if (!dep || !arr) return null;
    const durationObj = asRecord(itinerary?.total_duration ?? itinerary?.totalDuration);
    const durationLabel = asString(durationObj?.label) ?? "";
    const durationMinutes = parseDurationMinutes(durationLabel);
    const amenities = asArray(travel?.amenities).map((a3) => asRecord(a3)).filter((a3) => a3 !== null && typeof a3.id === "string").map((a3) => ({
      id: a3.id,
      label: asString(a3.label) ?? a3.id
    }));
    const hasInstantBooking = amenities.some((a3) => a3.id === "AUTOMATIC_APPROVAL");
    const hasAirConditioning = amenities.some((a3) => a3.id === "AIR_CONDITIONING");
    const hasMax2InBack = amenities.some((a3) => a3.id === "TWO_MAX_IN_THE_BACK");
    const driver = parseDriver(travel?.provider);
    const price = parsePrice(item.price);
    return {
      id,
      source,
      tripUrl: buildTripUrl(id, source, context, originHost),
      departure: dep,
      arrival: arr,
      durationLabel,
      durationMinutes,
      priceAmount: price.amount,
      priceFormatted: price.formatted,
      driver,
      amenities,
      hasInstantBooking,
      hasAirConditioning,
      hasMax2InBack,
      hasVerifiedDriver: driver.verified || driver.superDriver,
      isFull: price.isFull,
      fromSource
    };
  }
  function parseSearchMapResponse(raw, context, originHost = "https://www.blablacar.in") {
    const root = asRecord(raw);
    if (!root) return { trips: [], totalCount: 0 };
    const searchUuid = asString(root.search_uuid ?? root.searchUuid) ?? context?.searchUuid;
    const resultsMap = asRecord(root.results_map ?? root.resultsMap);
    if (!resultsMap) return { trips: [], totalCount: 0, searchUuid };
    const totalCount = asNumber(resultsMap.trips_count ?? resultsMap.tripsCount) ?? 0;
    const rawTrips = asArray(resultsMap.trips);
    const enrichedContext = { ...context, searchUuid };
    const trips = [];
    for (const item of rawTrips) {
      const parsed = parseTripItem(item, "map", enrichedContext, originHost);
      if (parsed) trips.push(parsed);
    }
    return { trips, totalCount, searchUuid };
  }
  function parseSearchV9Response(raw, fromSource = "search_v9", context, originHost = "https://www.blablacar.in") {
    const root = asRecord(raw);
    if (!root) return { trips: [] };
    const searchUuid = asString(root.search_uuid ?? root.searchUuid) ?? context?.searchUuid;
    const searchFlowUuid = asString(root.search_flow_uuid ?? root.searchFlowUuid) ?? context?.searchFlowUuid;
    const results = asRecord(root.resultsContent ?? root.results);
    if (!results) return { trips: [], searchUuid, searchFlowUuid };
    const mapObj = asRecord(results.map);
    const rawSearchCoords = asRecord(mapObj?.search_coordinates ?? mapObj?.searchCoordinates);
    const depSearchCoord = parseCoordinates(rawSearchCoords?.departure);
    const arrSearchCoord = parseCoordinates(rawSearchCoords?.arrival);
    const searchCoordinates = depSearchCoord && arrSearchCoord ? { departure: depSearchCoord, arrival: arrSearchCoord } : void 0;
    const totalCount = asNumber(mapObj?.trips_count ?? mapObj?.tripsCount) ?? void 0;
    const pagination = asRecord(results.pagination);
    const nextPageCursor = asString(pagination?.next_cursor ?? pagination?.nextPageCursor);
    const rawItems = asArray(results.search_items ?? results.searchItems);
    const enrichedContext = {
      ...context,
      searchUuid,
      searchFlowUuid
    };
    const trips = [];
    for (const item of rawItems) {
      const parsed = parseTripItem(item, fromSource, enrichedContext, originHost);
      if (parsed) trips.push(parsed);
    }
    return {
      trips,
      searchCoordinates,
      searchUuid,
      searchFlowUuid,
      nextPageCursor,
      totalCount
    };
  }
  function parseSsrCache(rawCache, originHost = "https://www.blablacar.in") {
    const cache = asRecord(rawCache);
    if (!cache) return null;
    for (const [key, entry] of Object.entries(cache)) {
      if (!key.includes("/trip/search/v9")) continue;
      const rec = asRecord(entry);
      const val = rec?.value ?? rec;
      const parsed = parseSearchV9Response(val, "ssr", void 0, originHost);
      if (parsed.trips.length > 0 || parsed.searchCoordinates) {
        return parsed;
      }
    }
    return null;
  }
  function extractSsrCacheFromScriptText(scriptText) {
    const marker = 'window["__INFRASTRUCTURE__cache"]=';
    const idx = scriptText.indexOf(marker);
    if (idx === -1) return null;
    const raw = scriptText.slice(idx + marker.length).trimStart();
    if (!raw.startsWith("{")) return null;
    let depth = 0;
    let inStr = false;
    let escaped = false;
    let endPos = -1;
    for (let i4 = 0; i4 < raw.length; i4++) {
      const ch = raw[i4];
      if (inStr) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === "{") depth += 1;
        else if (ch === "}") {
          depth -= 1;
          if (depth === 0) {
            endPos = i4 + 1;
            break;
          }
        }
      }
    }
    if (endPos <= 0) return null;
    const jsonish = raw.slice(0, endPos).replace(new RegExp("(?<=[:,\\[])undefined(?=[,\\]}])", "g"), "null");
    try {
      return JSON.parse(jsonish);
    } catch {
      return null;
    }
  }
  function parseRideRouteResponse(rideId, raw) {
    const root = asRecord(raw);
    const route = asRecord(root?.route);
    if (!route) return null;
    const pins = [];
    for (const p3 of asArray(route.pins)) {
      const pin = asRecord(p3);
      const place = asRecord(pin?.place);
      const coords = parseCoordinates(place?.coordinates);
      if (!pin || !place || !coords) continue;
      pins.push({
        pinType: asString(pin.pin_type ?? pin.pinType) ?? "STOP",
        city: asString(place.city) ?? "",
        address: asString(place.address) ?? "",
        coordinates: coords,
        mapUrl: asString(pin.map_url ?? pin.mapUrl)
      });
    }
    const polylines = [];
    for (const leg of asArray(route.legs)) {
      const legRec = asRecord(leg);
      for (const step of asArray(legRec?.steps)) {
        if (typeof step === "string" && step.length > 0) {
          polylines.push(step);
        }
      }
    }
    return {
      rideId,
      fetchedAt: Date.now(),
      pins,
      polylines,
      decodedPath: decodePolylineSteps(polylines)
    };
  }
  function parseRideDetailsResponse(rideId, raw) {
    const root = asRecord(raw);
    if (!root) return null;
    const tripConditions = asArray(root.trip_conditions ?? root.tripConditions);
    let driver = null;
    let carrierVehicleTitle;
    for (const entry of tripConditions) {
      const rec = asRecord(entry);
      if (!rec) continue;
      if (!driver) {
        const candidateDriver = asRecord(rec.driver);
        if (candidateDriver) driver = candidateDriver;
      }
      if (!carrierVehicleTitle) {
        const vehInfo = asRecord(rec.vehicles_information ?? rec.vehiclesInformation);
        for (const carrier of asArray(vehInfo?.carriers)) {
          const title = asString(asRecord(asRecord(carrier)?.vehicle)?.title)?.trim();
          if (title) {
            carrierVehicleTitle = title;
            break;
          }
        }
      }
    }
    if (!driver) driver = asRecord(root.driver);
    const rawPrefs = asArray(driver?.preferences);
    const preferences = [];
    let vehicle;
    let isElectric = false;
    for (const item of rawPrefs) {
      const rec = asRecord(item);
      const type = asString(rec?.type);
      const label = asString(rec?.label)?.trim();
      if (!type || !label) continue;
      preferences.push({ type, label });
      if (type === "VEHICLE" && !vehicle) {
        vehicle = label;
      } else if (type === "ELECTRIC_VEHICLE") {
        isElectric = true;
      }
    }
    if (!vehicle) {
      vehicle = carrierVehicleTitle ?? asString(asRecord(root.vehicle)?.title)?.trim();
    }
    let driverMessage;
    const profile = asRecord(driver?.profile);
    for (const entry of asArray(profile?.info)) {
      const rec = asRecord(entry);
      const msg = asString(
        asRecord(rec?.driver_message ?? rec?.driverMessage)?.message
      )?.trim();
      if (msg) {
        driverMessage = msg;
        break;
      }
    }
    if (!driver && !vehicle && preferences.length === 0) return null;
    return {
      rideId,
      fetchedAt: Date.now(),
      vehicle,
      isElectric,
      preferences,
      driverMessage
    };
  }
  function parseLocationSuggestionsResponse(raw) {
    return asArray(raw).map((item) => asRecord(item)).filter((rec) => rec !== null && typeof rec.id === "string").map((rec) => ({
      id: rec.id,
      address: asString(rec.address) ?? "",
      mainText: asString(rec.main_text ?? rec.mainText) ?? "",
      secondaryText: asString(rec.secondary_text ?? rec.secondaryText),
      precise: Boolean(rec.precise),
      types: asArray(rec.types).filter((t3) => typeof t3 === "string")
    }));
  }
  function parseLocationDetailsResponse(raw) {
    const rec = asRecord(raw);
    if (!rec) return null;
    const coords = parseCoordinates(rec);
    if (!coords) return null;
    const name = asString(rec.formatted_address ?? rec.formattedAddress) ?? asString(rec.name) ?? asString(rec.city) ?? "Selected Location";
    return {
      name,
      coordinates: coords,
      precise: Boolean(rec.precise)
    };
  }

  // src/core/adapters/blablacar-client.ts
  var SERVER_FACET_KEYS = [
    "power",
    "electric_vehicle",
    "smokers",
    "pets"
  ];
  function buildServerFacetKey(facets) {
    if (!facets) return "";
    return SERVER_FACET_KEYS.filter((k3) => facets[k3] === true).join("|");
  }
  function generateUuid() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c3) => {
      const r3 = Math.random() * 16 | 0;
      return (c3 === "x" ? r3 : r3 & 3 | 8).toString(16);
    });
  }
  function isBotChallengeResponse(res) {
    if (res.status === 403 || res.status === 429) return true;
    if (res.contentType?.includes("text/html") && /captcha-delivery\.com|datadome/i.test(res.bodyText)) {
      return true;
    }
    return false;
  }
  var BlaBlaCarClient = class {
    transport;
    cache;
    minDelayMs;
    edgeBaseUrl;
    webOrigin;
    capturedHeaders = {};
    queue = Promise.resolve();
    lastRequestAt = 0;
    health = {
      authMode: "unknown",
      circuitBreakerTripped: false,
      lastStatus: null,
      lastError: null,
      requestsMade: 0,
      hasCapturedHeaders: false
    };
    healthListeners = /* @__PURE__ */ new Set();
    constructor(options) {
      this.transport = options.transport;
      this.cache = options.cache;
      this.minDelayMs = options.minDelayMs ?? 1200;
      this.edgeBaseUrl = options.edgeBaseUrl ?? "https://edge.blablacar.in";
      this.webOrigin = options.webOrigin ?? "https://www.blablacar.in";
    }
    onHealthChange(listener) {
      this.healthListeners.add(listener);
      listener({ ...this.health });
      return () => this.healthListeners.delete(listener);
    }
    getHealth() {
      return { ...this.health };
    }
    updateCapturedHeaders(headers) {
      this.capturedHeaders = { ...this.capturedHeaders, ...headers };
      this.health.hasCapturedHeaders = Boolean(
        this.capturedHeaders["x-visitor-id"] || this.capturedHeaders["x-client"]
      );
      this.emitHealth();
    }
    setAuthMode(mode) {
      if (this.health.authMode !== mode) {
        this.health.authMode = mode;
        this.emitHealth();
      }
    }
    resetCircuitBreaker() {
      this.health.circuitBreakerTripped = false;
      this.health.lastError = null;
      this.emitHealth();
    }
    emitHealth() {
      const snap = { ...this.health };
      for (const fn of this.healthListeners) fn(snap);
    }
    buildHeaders(endpointLabel, codegenVersion, bcp47Locale = false) {
      const rawLocale = this.capturedHeaders["x-locale"] ?? "en_IN";
      const locale = bcp47Locale ? rawLocale.replace("_", "-") : rawLocale;
      const headers = {
        "x-client": this.capturedHeaders["x-client"] ?? "SPA|1.0.0",
        "x-locale": locale,
        "x-currency": this.capturedHeaders["x-currency"] ?? "INR",
        "x-correlation-id": generateUuid(),
        "x-blablacar-openapi-codegen-endpoint": endpointLabel,
        "x-blablacar-openapi-codegen-type": "typescript",
        "x-blablacar-openapi-codegen-version": codegenVersion
      };
      if (this.capturedHeaders["x-visitor-id"]) {
        headers["x-visitor-id"] = this.capturedHeaders["x-visitor-id"];
      }
      return headers;
    }
    enqueue(fn, respectMinDelay = true) {
      const run = async () => {
        if (this.health.circuitBreakerTripped) {
          throw new Error(
            this.health.lastError ?? "Paused automatically after receiving a challenge/rate-limit response."
          );
        }
        if (respectMinDelay && this.lastRequestAt > 0) {
          const waitMs = this.lastRequestAt + this.minDelayMs - Date.now();
          if (waitMs > 0) {
            await new Promise((r3) => setTimeout(r3, waitMs));
          }
        }
        this.lastRequestAt = Date.now();
        return fn();
      };
      const next = this.queue.then(run, run);
      this.queue = next.catch(() => void 0);
      return next;
    }
    async requestJson(url, endpointLabel, codegenVersion, respectMinDelay = true, bcp47Locale = false) {
      return this.enqueue(async () => {
        const res = await this.transport(
          url,
          this.buildHeaders(endpointLabel, codegenVersion, bcp47Locale)
        );
        this.health.requestsMade += 1;
        this.health.lastStatus = res.status;
        if (isBotChallengeResponse(res)) {
          this.health.circuitBreakerTripped = true;
          this.health.lastError = `Paused on HTTP ${res.status} protection check. Complete any verification directly on blablacar.in before continuing.`;
          this.emitHealth();
          throw new Error(this.health.lastError);
        }
        if (!res.ok) {
          this.health.lastError = `HTTP ${res.status} from ${endpointLabel}`;
          this.emitHealth();
          throw new Error(this.health.lastError);
        }
        this.health.lastError = null;
        this.emitHealth();
        return JSON.parse(res.bodyText);
      }, respectMinDelay);
    }
    /**
     * Fetches the full map ride set (/trip/search/map) in one single request,
     * optionally forwarding server-side facet filters like f[power]=true.
     */
    async fetchSearchMap(context, serverFacets) {
      if (!context.searchCoordinates) {
        throw new Error("Search coordinates unavailable yet. Wait for search results or select locations.");
      }
      const { departure, arrival } = context.searchCoordinates;
      const params = new URLSearchParams();
      params.set(
        "departure_center",
        `${departure.latitude.toFixed(6)},${departure.longitude.toFixed(6)}`
      );
      params.set(
        "arrival_center",
        `${arrival.latitude.toFixed(6)},${arrival.longitude.toFixed(6)}`
      );
      if (context.departureDate) params.set("departure_date", context.departureDate);
      params.set("requested_seats", String(context.requestedSeats || 1));
      params.set("supply", context.supply || "CARPOOLING");
      if (context.searchUuid) params.set("search_uuid", context.searchUuid);
      if (context.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
      params.set("search_origin", "SEARCH");
      params.set("jrny_stp", "ONE_WAY");
      if (serverFacets) {
        for (const key of SERVER_FACET_KEYS) {
          if (serverFacets[key]) {
            params.set(`f[${key}]`, "true");
          }
        }
      }
      const url = `${this.edgeBaseUrl}/trip/search/map?${params.toString()}`;
      const json = await this.requestJson(url, "GET /trip/search/map", "4.2247.0", false);
      return parseSearchMapResponse(json, context, this.webOrigin);
    }
    /**
     * Fetches one paginated page of /trip/search/v9 if needed as fallback.
     */
    async fetchSearchV9Page(context, cursor) {
      const params = new URLSearchParams();
      if (context.fromPlaceId) params.set("from_place_id", context.fromPlaceId);
      else if (context.fromLabel) params.set("from_address", context.fromLabel);
      if (context.toPlaceId) params.set("to_place_id", context.toPlaceId);
      else if (context.toLabel) params.set("to_address", context.toLabel);
      if (context.departureDate) params.set("departure_date", context.departureDate);
      params.set("requested_seats", String(context.requestedSeats || 1));
      params.set("supply", context.supply || "CARPOOLING");
      if (cursor) params.set("from_cursor", cursor);
      if (context.searchUuid) params.set("search_uuid", context.searchUuid);
      if (context.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
      params.set("search_origin", "SEARCH");
      params.set("jrny_stp", "ONE_WAY");
      const url = `${this.edgeBaseUrl}/trip/search/v9?${params.toString()}`;
      const json = await this.requestJson(url, "GET /trip/search/v9", "4.2195.0", true);
      return parseSearchV9Response(json, "search_v9", context, this.webOrigin);
    }
    /**
     * Lazily fetches /ride-route?rideId=<id> with local IndexedDB caching and strict pacing.
     */
    async getRideRoute(rideId) {
      const cached = await this.cache.getRoute(rideId);
      if (cached) return cached;
      const url = `${this.edgeBaseUrl}/ride-route?rideId=${encodeURIComponent(rideId)}`;
      const json = await this.requestJson(url, "GET /ride-route", "4.2195.0", true);
      const parsed = parseRideRouteResponse(rideId, json);
      if (parsed) {
        await this.cache.putRoute(parsed);
      }
      return parsed;
    }
    /**
     * Lazily fetches GET /ride/v3 for a single ride to surface optional vehicle info & driver note.
     * Cached locally for 6h and strictly rate-limited (never called during bulk route scans).
     */
    async getRideDetails(trip, context) {
      const cached = await this.cache.getRideDetails(trip.id);
      if (cached) return cached;
      const params = new URLSearchParams();
      params.set("source", trip.source || "CARPOOLING");
      params.set("id", trip.id);
      if (context?.requestedSeats) {
        params.set("requested_seats", String(context.requestedSeats));
      }
      params.set("search_origin", "SEARCH");
      if (context?.searchUuid) params.set("search_uuid", context.searchUuid);
      if (context?.searchFlowUuid) params.set("search_flow_uuid", context.searchFlowUuid);
      params.set("jrny_stp", "ONE_WAY");
      const url = `${this.edgeBaseUrl}/ride/v3?${params.toString()}`;
      const json = await this.requestJson(url, "GET /ride/v3", "4.2195.0", true);
      const parsed = parseRideDetailsResponse(trip.id, json);
      if (parsed) {
        await this.cache.putRideDetails(parsed);
      }
      return parsed;
    }
    async suggestLocations(query) {
      const trimmed = query.trim();
      if (!trimmed) return [];
      const params = new URLSearchParams({
        query: trimmed,
        with_user_history: "true"
      });
      const url = `${this.edgeBaseUrl}/location/suggestions?${params.toString()}`;
      const json = await this.requestJson(url, "GET /location/suggestions", "4.2211.0", false, true);
      return parseLocationSuggestionsResponse(json);
    }
    async resolvePlaceCoordinates(placeId) {
      const cached = await this.cache.getPlace(placeId);
      if (cached) {
        return { name: cached.name, coordinates: cached.coordinates };
      }
      const params = new URLSearchParams({ id: placeId });
      const url = `${this.edgeBaseUrl}/location/details?${params.toString()}`;
      const json = await this.requestJson(url, "GET /location/details", "4.2211.0", false, true);
      const details = parseLocationDetailsResponse(json);
      if (details) {
        await this.cache.putPlace(placeId, details.name, details.coordinates);
        return { name: details.name, coordinates: details.coordinates };
      }
      return null;
    }
  };

  // src/core/adapters/search-context.ts
  function isBlaBlaCarSearchUrl(href) {
    try {
      const url = new URL(href);
      return url.pathname === "/search" || url.pathname.startsWith("/search-car-sharing");
    } catch {
      return false;
    }
  }
  function parseSearchContextFromUrl(href, fallbackCoords) {
    try {
      const url = new URL(href);
      if (!isBlaBlaCarSearchUrl(href)) return null;
      const p3 = url.searchParams;
      const fromLabel = p3.get("fn") ?? "Origin";
      const toLabel = p3.get("tn") ?? "Destination";
      const departureDate = p3.get("db") ?? "";
      const seatsRaw = parseInt(p3.get("seats") ?? "1", 10);
      const requestedSeats = Number.isFinite(seatsRaw) && seatsRaw >= 1 ? seatsRaw : 1;
      const supply = (p3.get("transport_type") ?? p3.get("supply") ?? "CARPOOLING").toUpperCase();
      return {
        fromLabel,
        toLabel,
        fromPlaceId: p3.get("from_place_id") ?? void 0,
        toPlaceId: p3.get("to_place_id") ?? void 0,
        departureDate,
        requestedSeats,
        supply: supply === "ALL" ? "ALL" : "CARPOOLING",
        searchUuid: p3.get("search_uuid") ?? void 0,
        searchFlowUuid: p3.get("search_flow_uuid") ?? void 0,
        searchCoordinates: fallbackCoords,
        pageUrl: href
      };
    } catch {
      return null;
    }
  }

  // src/core/cache/route-cache.ts
  var DB_NAME = "betterblacar_cache_v1";
  var DB_VERSION = 2;
  var STORE_ROUTES = "routes";
  var STORE_PLACES = "places";
  var STORE_DETAILS = "ride_details";
  var ROUTE_TTL_MS = 6 * 60 * 60 * 1e3;
  var DETAILS_TTL_MS = 6 * 60 * 60 * 1e3;
  var PLACE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
  function hasIndexedDb() {
    return typeof indexedDB !== "undefined";
  }
  function openCacheDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_ROUTES)) {
          db.createObjectStore(STORE_ROUTES, { keyPath: "rideId" });
        }
        if (!db.objectStoreNames.contains(STORE_PLACES)) {
          db.createObjectStore(STORE_PLACES, { keyPath: "placeId" });
        }
        if (!db.objectStoreNames.contains(STORE_DETAILS)) {
          db.createObjectStore(STORE_DETAILS, { keyPath: "rideId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  var ClientCache = class {
    memRoutes = /* @__PURE__ */ new Map();
    memDetails = /* @__PURE__ */ new Map();
    memPlaces = /* @__PURE__ */ new Map();
    dbPromise = null;
    getDb() {
      if (!hasIndexedDb()) return null;
      if (!this.dbPromise) {
        this.dbPromise = openCacheDb().catch(() => {
          this.dbPromise = null;
          throw new Error("IndexedDB unavailable");
        });
      }
      return this.dbPromise;
    }
    async getRoute(rideId) {
      const mem = this.memRoutes.get(rideId);
      if (mem && Date.now() - mem.fetchedAt < ROUTE_TTL_MS) {
        return mem;
      }
      const dbP = this.getDb();
      if (!dbP) return null;
      try {
        const db = await dbP;
        const entry = await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_ROUTES, "readonly");
          const req = tx.objectStore(STORE_ROUTES).get(rideId);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        if (entry && Date.now() - entry.fetchedAt < ROUTE_TTL_MS) {
          this.memRoutes.set(rideId, entry);
          return entry;
        }
        return null;
      } catch {
        return null;
      }
    }
    async putRoute(route) {
      this.memRoutes.set(route.rideId, route);
      const dbP = this.getDb();
      if (!dbP) return;
      try {
        const db = await dbP;
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_ROUTES, "readwrite");
          tx.objectStore(STORE_ROUTES).put(route);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
      }
    }
    async getRideDetails(rideId) {
      const mem = this.memDetails.get(rideId);
      if (mem && Date.now() - mem.fetchedAt < DETAILS_TTL_MS) {
        return mem;
      }
      const dbP = this.getDb();
      if (!dbP) return null;
      try {
        const db = await dbP;
        const entry = await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_DETAILS, "readonly");
          const req = tx.objectStore(STORE_DETAILS).get(rideId);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        if (entry && Date.now() - entry.fetchedAt < DETAILS_TTL_MS) {
          this.memDetails.set(rideId, entry);
          return entry;
        }
        return null;
      } catch {
        return null;
      }
    }
    async putRideDetails(details) {
      this.memDetails.set(details.rideId, details);
      const dbP = this.getDb();
      if (!dbP) return;
      try {
        const db = await dbP;
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_DETAILS, "readwrite");
          tx.objectStore(STORE_DETAILS).put(details);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
      }
    }
    async getPlace(placeId) {
      const mem = this.memPlaces.get(placeId);
      if (mem && Date.now() - mem.fetchedAt < PLACE_TTL_MS) {
        return mem;
      }
      const dbP = this.getDb();
      if (!dbP) return null;
      try {
        const db = await dbP;
        const entry = await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PLACES, "readonly");
          const req = tx.objectStore(STORE_PLACES).get(placeId);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        if (entry && Date.now() - entry.fetchedAt < PLACE_TTL_MS) {
          this.memPlaces.set(placeId, entry);
          return entry;
        }
        return null;
      } catch {
        return null;
      }
    }
    async putPlace(placeId, name, coordinates) {
      const entry = { placeId, name, coordinates, fetchedAt: Date.now() };
      this.memPlaces.set(placeId, entry);
      const dbP = this.getDb();
      if (!dbP) return;
      try {
        const db = await dbP;
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_PLACES, "readwrite");
          tx.objectStore(STORE_PLACES).put(entry);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
      }
    }
  };

  // src/core/filters.ts
  var DEFAULT_FILTER_STATE = {
    maxPickupKm: null,
    maxDropoffKm: null,
    useCorridorMatch: true,
    verifiedOnly: false,
    instantBookingOnly: false,
    acOnly: false,
    max2BackOnly: false,
    maxPrice: null,
    timeWindow: "ALL",
    departureTimeMin: null,
    departureTimeMax: null,
    sortBy: "COMBINED",
    serverFacets: {
      power: false,
      electric_vehicle: false,
      smokers: false,
      pets: false
    },
    selectedDepartureAreas: [],
    selectedArrivalAreas: [],
    departureAddressQuery: "",
    arrivalAddressQuery: ""
  };
  function exceedsRadius(distanceKm, limitKm) {
    return limitKm !== null && distanceKm > limitKm;
  }
  function matchesSelectedArea(location, selected) {
    if (selected.length === 0) return true;
    const norm = location.trim().toLowerCase();
    return selected.some((s3) => s3.trim().toLowerCase() === norm);
  }
  function matchesAddressText(query, primaryLocation, secondaryLocation, loadedAddress) {
    const q3 = query.trim().toLowerCase();
    if (!q3) return true;
    const haystack = [primaryLocation, secondaryLocation, loadedAddress].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(q3);
  }
  function extractRouteEndpointAddresses(route, trip) {
    if (!route || route.pins.length === 0) {
      return { pickupAddress: null, dropoffAddress: null };
    }
    let bestPickupPin = route.pins[0];
    let bestPickupDist = Number.POSITIVE_INFINITY;
    for (const pin of route.pins) {
      const d3 = haversineKm(trip.departure.coordinates, pin.coordinates);
      if (d3 < bestPickupDist) {
        bestPickupDist = d3;
        bestPickupPin = pin;
      }
    }
    let bestDropoffPin = route.pins[route.pins.length - 1];
    let bestDropoffDist = Number.POSITIVE_INFINITY;
    for (const pin of route.pins) {
      if (route.pins.length > 1 && pin === bestPickupPin) continue;
      const d3 = haversineKm(trip.arrival.coordinates, pin.coordinates);
      if (d3 < bestDropoffDist) {
        bestDropoffDist = d3;
        bestDropoffPin = pin;
      }
    }
    const formatPin = (p3) => {
      if (!p3) return null;
      const addr = p3.address.trim();
      return addr || p3.city.trim() || null;
    };
    return {
      pickupAddress: formatPin(bestPickupPin),
      dropoffAddress: formatPin(bestDropoffPin)
    };
  }
  function collectAreaOptions(trips) {
    const depCounts = /* @__PURE__ */ new Map();
    const arrCounts = /* @__PURE__ */ new Map();
    for (const t3 of trips) {
      const dep = t3.departure.location.trim();
      if (dep) depCounts.set(dep, (depCounts.get(dep) ?? 0) + 1);
      const arr = t3.arrival.location.trim();
      if (arr) arrCounts.set(arr, (arrCounts.get(arr) ?? 0) + 1);
    }
    const toSortedList = (m3) => Array.from(m3.entries()).map(([name, count]) => ({ name, count })).sort((a3, b2) => b2.count - a3.count || a3.name.localeCompare(b2.name));
    return {
      departureAreas: toSortedList(depCounts),
      arrivalAreas: toSortedList(arrCounts)
    };
  }
  function matchesMetadataFilters(trip, filters) {
    if (!matchesSelectedArea(trip.departure.location, filters.selectedDepartureAreas)) return false;
    if (!matchesSelectedArea(trip.arrival.location, filters.selectedArrivalAreas)) return false;
    if (filters.verifiedOnly && !trip.hasVerifiedDriver) return false;
    if (filters.instantBookingOnly && !trip.hasInstantBooking) return false;
    if (filters.acOnly && !trip.hasAirConditioning) return false;
    if (filters.max2BackOnly && !trip.hasMax2InBack) return false;
    if (filters.maxPrice !== null && trip.priceAmount !== null && trip.priceAmount > filters.maxPrice) {
      return false;
    }
    if (filters.departureTimeMin !== null || filters.departureTimeMax !== null) {
      if (!matchesCustomTimeRange(trip.departure.time, filters.departureTimeMin, filters.departureTimeMax)) {
        return false;
      }
    } else if (!matchesTimeWindow(trip.departure.time, filters.timeWindow)) {
      return false;
    }
    return true;
  }
  function parseMinutesOfDay(hhmm) {
    const m3 = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
    if (!m3) return null;
    const h3 = parseInt(m3[1], 10);
    const mins = parseInt(m3[2], 10);
    if (h3 < 0 || h3 > 23 || mins < 0 || mins > 59) return null;
    return h3 * 60 + mins;
  }
  function matchesCustomTimeRange(hhmm, minMins, maxMins) {
    const mins = parseMinutesOfDay(hhmm);
    if (mins === null) return true;
    if (minMins !== null && maxMins !== null && minMins > maxMins) {
      return mins >= minMins || mins <= maxMins;
    }
    if (minMins !== null && mins < minMins) return false;
    if (maxMins !== null && mins > maxMins) return false;
    return true;
  }
  function matchesTimeWindow(hhmm, window2) {
    if (window2 === "ALL") return true;
    const mins = parseMinutesOfDay(hhmm);
    if (mins === null) return true;
    switch (window2) {
      case "BEFORE_06":
        return mins < 360;
      case "06_12":
        return mins >= 360 && mins <= 720;
      case "12_18":
        return mins > 720 && mins <= 1080;
      case "AFTER_18":
        return mins > 1080;
    }
  }
  function scoreTrips(trips, origin, destination, routesById, useCorridorMatch) {
    return trips.map((trip) => {
      const pickupDistanceKm = haversineKm(origin, trip.departure.coordinates);
      const dropoffDistanceKm = haversineKm(destination, trip.arrival.coordinates);
      let corridorPickupKm = null;
      let corridorDropoffKm = null;
      let corridorForward = null;
      const route = routesById.get(trip.id);
      if (route && route.decodedPath.length > 0) {
        const corridor = evaluateCorridorMatch(origin, destination, route.decodedPath);
        corridorPickupKm = corridor.pickupKm;
        corridorDropoffKm = corridor.dropoffKm;
        corridorForward = corridor.forward;
      }
      const canUseCorridor = useCorridorMatch && corridorPickupKm !== null && corridorDropoffKm !== null && corridorForward === true;
      const effectivePickupKm = canUseCorridor ? Math.min(pickupDistanceKm, corridorPickupKm) : pickupDistanceKm;
      const effectiveDropoffKm = canUseCorridor ? Math.min(dropoffDistanceKm, corridorDropoffKm) : dropoffDistanceKm;
      const { pickupAddress, dropoffAddress } = extractRouteEndpointAddresses(route, trip);
      return {
        ...trip,
        pickupDistanceKm,
        dropoffDistanceKm,
        corridorPickupKm,
        corridorDropoffKm,
        corridorForward,
        effectivePickupKm,
        effectiveDropoffKm,
        combinedScoreKm: effectivePickupKm + effectiveDropoffKm,
        maxEndpointKm: Math.max(effectivePickupKm, effectiveDropoffKm),
        pickupAddress,
        dropoffAddress
      };
    });
  }
  function filterAndSortTrips(scored, filters) {
    const filtered = scored.filter((t3) => {
      if (exceedsRadius(t3.effectivePickupKm, filters.maxPickupKm)) return false;
      if (exceedsRadius(t3.effectiveDropoffKm, filters.maxDropoffKm)) return false;
      if (!matchesMetadataFilters(t3, filters)) return false;
      if (!matchesAddressText(
        filters.departureAddressQuery,
        t3.departure.location,
        t3.departure.secondaryLocation,
        t3.pickupAddress
      )) {
        return false;
      }
      if (!matchesAddressText(
        filters.arrivalAddressQuery,
        t3.arrival.location,
        t3.arrival.secondaryLocation,
        t3.dropoffAddress
      )) {
        return false;
      }
      return true;
    });
    return filtered.sort((a3, b2) => {
      switch (filters.sortBy) {
        case "COMBINED":
          return a3.combinedScoreKm - b2.combinedScoreKm;
        case "PICKUP_DIST":
          return a3.effectivePickupKm - b2.effectivePickupKm || a3.effectiveDropoffKm - b2.effectiveDropoffKm;
        case "DROPOFF_DIST":
          return a3.effectiveDropoffKm - b2.effectiveDropoffKm || a3.effectivePickupKm - b2.effectivePickupKm;
        case "MAX_ENDPOINT":
          return a3.maxEndpointKm - b2.maxEndpointKm || a3.combinedScoreKm - b2.combinedScoreKm;
        case "DEPARTURE_TIME": {
          const am = parseMinutesOfDay(a3.departure.time) ?? 9999;
          const bm = parseMinutesOfDay(b2.departure.time) ?? 9999;
          return am - bm || a3.combinedScoreKm - b2.combinedScoreKm;
        }
        case "PRICE": {
          const ap = a3.priceAmount ?? Number.MAX_SAFE_INTEGER;
          const bp = b2.priceAmount ?? Number.MAX_SAFE_INTEGER;
          return ap - bp || a3.combinedScoreKm - b2.combinedScoreKm;
        }
      }
    });
  }
  function mergeTrips(existing, incoming) {
    const priority = {
      ssr: 1,
      search_v9: 2,
      map: 3
    };
    const byId = /* @__PURE__ */ new Map();
    for (const t3 of existing) {
      byId.set(t3.id, t3);
    }
    for (const t3 of incoming) {
      const prev = byId.get(t3.id);
      if (!prev || priority[t3.fromSource] >= priority[prev.fromSource]) {
        byId.set(t3.id, t3);
      }
    }
    return Array.from(byId.values());
  }
  function getCorridorCandidates(scored, filters, fetchedRouteIds, origin, destination, options = {}) {
    const outerMarginKm = options.outerMarginKm ?? 8;
    const maxDetourKm = options.maxDetourKm ?? 15;
    const ignoreMeta = options.ignoreMetadataFilters === true;
    const ranked = [];
    for (const t3 of scored) {
      if (fetchedRouteIds.has(t3.id)) continue;
      const alreadyMatchesStrict = !exceedsRadius(t3.effectivePickupKm, filters.maxPickupKm) && !exceedsRadius(t3.effectiveDropoffKm, filters.maxDropoffKm);
      if (alreadyMatchesStrict) continue;
      if (!ignoreMeta) {
        if (!matchesMetadataFilters(t3, filters)) continue;
        if (!matchesAddressText(
          filters.departureAddressQuery,
          t3.departure.location,
          t3.departure.secondaryLocation,
          t3.pickupAddress
        )) {
          continue;
        }
        if (!matchesAddressText(
          filters.arrivalAddressQuery,
          t3.arrival.location,
          t3.arrival.secondaryLocation,
          t3.dropoffAddress
        )) {
          continue;
        }
      }
      const inOuterPickup = filters.maxPickupKm === null || t3.pickupDistanceKm <= filters.maxPickupKm + outerMarginKm;
      const inOuterDropoff = filters.maxDropoffKm === null || t3.dropoffDistanceKm <= filters.maxDropoffKm + outerMarginKm;
      const inOuterMargin = inOuterPickup && inOuterDropoff;
      let totalDetourKm = Number.POSITIVE_INFINITY;
      let isForwardValid = false;
      if (origin && destination) {
        const detour = computeForwardDetour(
          origin,
          destination,
          t3.departure.coordinates,
          t3.arrival.coordinates
        );
        totalDetourKm = detour.totalDetourKm;
        const driverSpanKm = Math.max(
          1,
          haversineKm(t3.departure.coordinates, t3.arrival.coordinates)
        );
        const pickupBehindTol = Math.min(2, filters.maxPickupKm ?? 2) / driverSpanKm;
        const dropoffPastTol = Math.min(2, filters.maxDropoffKm ?? 2) / driverSpanKm;
        const validPickupOrder = filters.maxPickupKm === null || t3.pickupDistanceKm <= filters.maxPickupKm || detour.tPickup >= -pickupBehindTol;
        const validDropoffOrder = filters.maxDropoffKm === null || t3.dropoffDistanceKm <= filters.maxDropoffKm || detour.tDropoff <= 1 + dropoffPastTol;
        isForwardValid = detour.isForwardOrder && validPickupOrder && validDropoffOrder;
      }
      const inForwardCorridor = isForwardValid && totalDetourKm <= maxDetourKm;
      if (!inOuterMargin && !inForwardCorridor) continue;
      const pickupGap = filters.maxPickupKm === null ? 0 : Math.max(0, t3.pickupDistanceKm - filters.maxPickupKm);
      const dropoffGap = filters.maxDropoffKm === null ? 0 : Math.max(0, t3.dropoffDistanceKm - filters.maxDropoffKm);
      const endpointGapKm = pickupGap + dropoffGap;
      let rankScore;
      if (inForwardCorridor && totalDetourKm <= 6) {
        rankScore = totalDetourKm * 0.6 + endpointGapKm * 0.05;
      } else if (inForwardCorridor) {
        rankScore = Math.min(totalDetourKm, endpointGapKm * 1.4 + 2) + 0.1 * endpointGapKm;
      } else {
        rankScore = endpointGapKm * 1.5 + Math.min(totalDetourKm, 25) * 0.25;
      }
      ranked.push({ trip: t3, rankScore });
    }
    return ranked.sort((a3, b2) => a3.rankScore - b2.rankScore || a3.trip.combinedScoreKm - b2.trip.combinedScoreKm).map((item) => item.trip);
  }

  // node_modules/preact/hooks/dist/hooks.module.js
  var t2;
  var r2;
  var u2;
  var i2;
  var o2 = 0;
  var f2 = [];
  var c2 = l;
  var e2 = c2.__b;
  var a2 = c2.__r;
  var v2 = c2.diffed;
  var l2 = c2.__c;
  var m2 = c2.unmount;
  var p2 = c2.__;
  function s2(n2, t3) {
    c2.__h && c2.__h(r2, n2, o2 || t3), o2 = 0;
    var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
    return n2 >= u4.__.length && u4.__.push({}), u4.__[n2];
  }
  function d2(n2) {
    return o2 = 1, y2(D2, n2);
  }
  function y2(n2, u4, i4) {
    var o3 = s2(t2++, 2);
    if (o3.t = n2, !o3.__c && (o3.__ = [i4 ? i4(u4) : D2(void 0, u4), function(n3) {
      var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n3);
      t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
    }], o3.__c = r2, !r2.__f)) {
      var f4 = function(n3, t3, r3) {
        if (!o3.__c.__H) return true;
        var u5 = false, i5 = o3.__c.props !== n3;
        if (o3.__c.__H.__.some(function(n4) {
          if (n4.__N) {
            u5 = true;
            var t4 = n4.__[0];
            n4.__ = n4.__N, n4.__N = void 0, t4 !== n4.__[0] && (i5 = true);
          }
        }), c3) {
          var f5 = c3.call(this, n3, t3, r3);
          return u5 ? f5 || i5 : f5;
        }
        return !u5 || i5;
      };
      r2.__f = true;
      var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
      r2.componentWillUpdate = function(n3, t3, r3) {
        if (this.__e) {
          var u5 = c3;
          c3 = void 0, f4(n3, t3, r3), c3 = u5;
        }
        e3 && e3.call(this, n3, t3, r3);
      }, r2.shouldComponentUpdate = f4;
    }
    return o3.__N || o3.__;
  }
  function h2(n2, u4) {
    var i4 = s2(t2++, 3);
    !c2.__s && C2(i4.__H, u4) && (i4.__ = n2, i4.u = u4, r2.__H.__h.push(i4));
  }
  function A2(n2) {
    return o2 = 5, T2(function() {
      return { current: n2 };
    }, []);
  }
  function T2(n2, r3) {
    var u4 = s2(t2++, 7);
    return C2(u4.__H, r3) && (u4.__ = n2(), u4.__H = r3, u4.__h = n2), u4.__;
  }
  function q2(n2, t3) {
    return o2 = 8, T2(function() {
      return n2;
    }, t3);
  }
  function j2() {
    for (var n2; n2 = f2.shift(); ) {
      var t3 = n2.__H;
      if (n2.__P && t3) try {
        t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
      } catch (r3) {
        t3.__h = [], c2.__e(r3, n2.__v);
      }
    }
  }
  c2.__b = function(n2) {
    r2 = null, e2 && e2(n2);
  }, c2.__ = function(n2, t3) {
    n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
  }, c2.__r = function(n2) {
    a2 && a2(n2), t2 = 0;
    var i4 = (r2 = n2.__c).__H;
    i4 && (u2 === r2 ? (i4.__h = [], r2.__h = [], i4.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })) : (i4.__h.some(z2), i4.__h.some(B2), i4.__h = [], t2 = 0)), u2 = r2;
  }, c2.diffed = function(n2) {
    v2 && v2(n2);
    var t3 = n2.__c;
    t3 && t3.__H && (t3.__H.__h.length && (1 !== f2.push(t3) && i2 === c2.requestAnimationFrame || ((i2 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u, n3.u = void 0);
    })), u2 = r2 = null;
  }, c2.__c = function(n2, t3) {
    t3.some(function(n3) {
      try {
        n3.__h.some(z2), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || B2(n4);
        });
      } catch (r3) {
        t3.some(function(n4) {
          n4.__h && (n4.__h = []);
        }), t3 = [], c2.__e(r3, n3.__v);
      }
    }), l2 && l2(n2, t3);
  }, c2.unmount = function(n2) {
    m2 && m2(n2);
    var t3, r3 = n2.__c;
    r3 && r3.__H && (r3.__H.__.some(function(n3) {
      try {
        z2(n3);
      } catch (n4) {
        t3 = n4;
      }
    }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
  };
  var k2 = "function" == typeof requestAnimationFrame;
  function w2(n2) {
    var t3, r3 = function() {
      clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n2);
    }, u4 = setTimeout(r3, 35);
    k2 && (t3 = requestAnimationFrame(r3));
  }
  function z2(n2) {
    var t3 = r2, u4 = n2.__c;
    "function" == typeof u4 && (n2.__c = void 0, u4()), r2 = t3;
  }
  function B2(n2) {
    var t3 = r2;
    n2.__c = n2.__(), r2 = t3;
  }
  function C2(n2, t3) {
    return !n2 || n2.length !== t3.length || t3.some(function(t4, r3) {
      return t4 !== n2[r3];
    });
  }
  function D2(n2, t3) {
    return "function" == typeof t3 ? t3(n2) : t3;
  }

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
  var f3 = 0;
  var i3 = Array.isArray;
  function u3(e3, t3, n2, o3, i4, u4) {
    t3 || (t3 = {});
    var a3, c3, p3 = t3;
    if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
    var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f3, __i: -1, __u: 0, __source: i4, __self: u4 };
    if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
    return l.vnode && l.vnode(l3), l3;
  }

  // src/ui/components/DiagnosticsBar.tsx
  function computePopoverCoords(trigger) {
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 360;
    const vh = window.innerHeight || document.documentElement.clientHeight || 640;
    const width = Math.min(300, Math.max(220, vw - 20));
    const left = Math.round(Math.max(10, Math.min(rect.right - width, vw - width - 10)));
    const top = Math.round(Math.max(10, Math.min(rect.bottom + 6, Math.max(10, vh - 160))));
    const maxHeight = Math.max(140, vh - top - 14);
    return { top, left, width, maxHeight };
  }
  function DiagnosticsBar({
    health,
    loadedCount,
    totalAvailableCount,
    matchedCount,
    routesCachedCount,
    inIncognito = false,
    onResetCircuitBreaker,
    onOpenIncognito
  }) {
    const [open, setOpen] = d2(false);
    const [coords, setCoords] = d2(null);
    const btnRef = A2(null);
    h2(() => {
      if (!open) return;
      const sync = () => {
        if (btnRef.current) {
          setCoords(computePopoverCoords(btnRef.current));
        }
      };
      sync();
      window.addEventListener("resize", sync);
      return () => window.removeEventListener("resize", sync);
    }, [open]);
    const handleToggle = () => {
      setOpen((prev) => {
        const next = !prev;
        if (next && btnRef.current) {
          setCoords(computePopoverCoords(btnRef.current));
        }
        return next;
      });
    };
    const statusTone = health.circuitBreakerTripped ? "bbc-dot-red" : health.authMode === "guest" ? "bbc-dot-green" : health.authMode === "authenticated" ? "bbc-dot-amber" : "bbc-dot-blue";
    const statusShort = health.circuitBreakerTripped ? "Paused" : health.authMode === "guest" ? "Guest" : health.authMode === "authenticated" ? "Signed in" : "Active";
    return /* @__PURE__ */ u3("div", { style: { position: "relative", display: "inline-flex", alignItems: "center", gap: "6px" }, children: [
      /* @__PURE__ */ u3(
        "button",
        {
          ref: btnRef,
          type: "button",
          class: "bbc-btn bbc-btn-sm bbc-info-btn",
          "aria-expanded": open,
          title: "Session & rate-limit details",
          onClick: handleToggle,
          children: [
            /* @__PURE__ */ u3("span", { class: `bbc-status-dot ${statusTone}` }),
            /* @__PURE__ */ u3("span", { children: [
              "\u24D8 ",
              statusShort
            ] })
          ]
        }
      ),
      open && /* @__PURE__ */ u3(
        "div",
        {
          class: "bbc-info-popover",
          role: "dialog",
          "aria-label": "Session info",
          style: coords ? {
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            maxHeight: `${coords.maxHeight}px`
          } : void 0,
          children: [
            /* @__PURE__ */ u3("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }, children: [
              /* @__PURE__ */ u3("strong", { style: { fontSize: "12px", color: "#0f172a" }, children: "Session & Activity" }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "bbc-icon-close",
                  onClick: () => setOpen(false),
                  "aria-label": "Close session info",
                  children: "\u2715"
                }
              )
            ] }),
            /* @__PURE__ */ u3("div", { style: { fontSize: "12px", color: "#334155", display: "flex", flexDirection: "column", gap: "6px" }, children: [
              /* @__PURE__ */ u3("div", { children: [
                /* @__PURE__ */ u3("strong", { children: "Mode:" }),
                " ",
                health.authMode === "guest" ? "Guest session (not signed into an account)" : health.authMode === "authenticated" ? onOpenIncognito ? "Signed-in tab (use Guest Incognito below for heavy route browsing)" : "Signed-in tab (use a Private/Incognito tab for heavy route browsing)" : "Standard browser session"
              ] }),
              /* @__PURE__ */ u3("div", { children: [
                /* @__PURE__ */ u3("strong", { children: "Rides:" }),
                " ",
                matchedCount,
                " matching \xB7 ",
                loadedCount,
                " loaded",
                totalAvailableCount !== null && totalAvailableCount > loadedCount ? ` (${totalAvailableCount} total on BlaBlaCar)` : ""
              ] }),
              /* @__PURE__ */ u3("div", { children: [
                /* @__PURE__ */ u3("strong", { children: "Cached routes:" }),
                " ",
                routesCachedCount,
                " stored locally (6h cache) \xB7",
                " ",
                /* @__PURE__ */ u3("strong", { children: "Requests:" }),
                " ",
                health.requestsMade
              ] }),
              health.circuitBreakerTripped && /* @__PURE__ */ u3("div", { class: "bbc-pill bbc-pill-red", style: { justifyContent: "space-between", padding: "6px 8px" }, children: [
                /* @__PURE__ */ u3("span", { children: health.lastError ?? "Requests paused after challenge" }),
                /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn bbc-btn-sm", onClick: onResetCircuitBreaker, children: "Resume" })
              ] }),
              onOpenIncognito && !inIncognito && /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "bbc-btn bbc-btn-sm",
                  style: { width: "100%", marginTop: "2px" },
                  onClick: () => {
                    setOpen(false);
                    onOpenIncognito();
                  },
                  children: "\u{1F576} Open Search in Guest Incognito"
                }
              )
            ] })
          ]
        }
      )
    ] });
  }

  // src/ui/components/FilterSidebar.tsx
  var SLIDER_MAX_FINITE_KM = 30;
  var SLIDER_UNLIMITED_VAL = 30.5;
  var INITIAL_VISIBLE_AREAS = 6;
  var QUICK_RADIUS_OPTIONS = [
    { label: "2 km", value: 2 },
    { label: "5 km", value: 5 },
    { label: "10 km", value: 10 },
    { label: "Any", value: null }
  ];
  var TIME_WINDOW_PILLS = [
    { label: "All", value: "ALL" },
    { label: "< 6am", value: "BEFORE_06" },
    { label: "6\u201312", value: "06_12" },
    { label: "12\u20136pm", value: "12_18" },
    { label: "6pm+", value: "AFTER_18" }
  ];
  var TIER_B_FACETS = [
    { key: "power", label: "\u{1F50C} Power" },
    { key: "electric_vehicle", label: "\u{1F50B} EV" },
    { key: "pets", label: "\u{1F43E} Pets" },
    { key: "smokers", label: "\u{1F6AC} Smoking" }
  ];
  function StopRow({
    label,
    dotColor,
    anchorName,
    isPinActive,
    isEditActive,
    onTogglePin,
    onToggleEdit
  }) {
    return /* @__PURE__ */ u3("div", { class: "bbc-stop-row", children: [
      /* @__PURE__ */ u3("div", { class: "bbc-stop-meta", children: [
        /* @__PURE__ */ u3("span", { class: "bbc-dot", style: { background: dotColor } }),
        /* @__PURE__ */ u3("span", { class: "bbc-stop-label", children: [
          label,
          ":"
        ] }),
        /* @__PURE__ */ u3("span", { class: "bbc-stop-name", title: anchorName ?? "Not set", children: anchorName ?? "Not set" })
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-stop-actions", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-btn bbc-btn-xs ${isPinActive ? "bbc-btn-primary" : ""}`,
            onClick: onTogglePin,
            title: `Tap map to set ${label.toLowerCase()}`,
            children: isPinActive ? "Tap Map..." : "\u{1F4CD} Pin"
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-btn bbc-btn-xs ${isEditActive ? "bbc-btn-primary" : ""}`,
            onClick: onToggleEdit,
            title: `Search a different ${label.toLowerCase()} place`,
            children: "\u{1F50D} Edit"
          }
        )
      ] })
    ] });
  }
  function DistanceSlider({ label, valueKm, onChangeKm }) {
    const sliderVal = valueKm === null ? SLIDER_UNLIMITED_VAL : valueKm;
    return /* @__PURE__ */ u3("div", { class: "bbc-slider-row", children: [
      /* @__PURE__ */ u3("div", { class: "bbc-slider-label", children: [
        /* @__PURE__ */ u3("span", { children: label }),
        /* @__PURE__ */ u3("span", { class: `bbc-dist-readout ${valueKm === null ? "is-any" : ""}`, children: formatRadiusLimit(valueKm) })
      ] }),
      /* @__PURE__ */ u3(
        "input",
        {
          type: "range",
          min: "0.5",
          max: String(SLIDER_UNLIMITED_VAL),
          step: "0.5",
          class: "bbc-range",
          value: sliderVal,
          onInput: (e3) => {
            const raw = Number(e3.target.value);
            onChangeKm(raw > SLIDER_MAX_FINITE_KM ? null : raw);
          }
        }
      )
    ] });
  }
  function AreaFilterGroup({
    title,
    options,
    selected,
    addressQuery,
    addressPlaceholder,
    onToggleArea,
    onClearAreas,
    onChangeAddressQuery
  }) {
    const [expanded, setExpanded] = d2(false);
    const shown = expanded ? options : options.slice(0, INITIAL_VISIBLE_AREAS);
    const hiddenCount = Math.max(0, options.length - shown.length);
    return /* @__PURE__ */ u3("div", { class: "bbc-area-block", children: [
      /* @__PURE__ */ u3("div", { class: "bbc-area-header", children: [
        /* @__PURE__ */ u3("span", { children: title }),
        selected.length > 0 && /* @__PURE__ */ u3("button", { type: "button", class: "bbc-link-btn", onClick: onClearAreas, children: [
          "All (",
          selected.length,
          " selected)"
        ] })
      ] }),
      options.length > 0 && /* @__PURE__ */ u3("div", { class: "bbc-chip-group", children: [
        shown.map((opt) => {
          const active = selected.includes(opt.name);
          return /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: `bbc-chip bbc-chip-compact ${active ? "active" : ""}`,
              onClick: () => onToggleArea(opt.name),
              children: [
                opt.name,
                " (",
                opt.count,
                ")"
              ]
            },
            opt.name
          );
        }),
        options.length > INITIAL_VISIBLE_AREAS && /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "bbc-chip bbc-chip-compact",
            onClick: () => setExpanded((prev) => !prev),
            children: expanded ? "Less" : `+${hiddenCount} more`
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { style: { display: "flex", gap: "4px", marginTop: "2px" }, children: [
        /* @__PURE__ */ u3(
          "input",
          {
            type: "text",
            class: "bbc-input bbc-input-sm",
            placeholder: addressPlaceholder,
            value: addressQuery,
            onInput: (e3) => {
              e3.stopPropagation();
              onChangeAddressQuery(e3.target.value);
            },
            onKeyDown: (e3) => e3.stopPropagation(),
            onKeyUp: (e3) => e3.stopPropagation(),
            onKeyPress: (e3) => e3.stopPropagation()
          }
        ),
        addressQuery && /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "bbc-btn bbc-btn-xs",
            onClick: () => onChangeAddressQuery(""),
            title: "Clear text filter",
            children: "\u2715"
          }
        )
      ] })
    ] });
  }
  function FilterSidebar({
    filters,
    originAnchor,
    destAnchor,
    hasCustomAnchors,
    pinMode,
    isBatchFetchingRoutes,
    canFetchMoreRoutes,
    corridorCandidatesCount,
    isScanningCorridor,
    isLoadingFacet,
    departureAreas,
    arrivalAreas,
    routesCachedCount,
    onChangeFilters,
    onTogglePinMode,
    onSearchSuggestions,
    onSelectSuggestion,
    onBatchFetchRoutes,
    onScanCorridorRoutes,
    onResetAnchors
  }) {
    const [editingTarget, setEditingTarget] = d2(null);
    const [query, setQuery] = d2("");
    const [suggestions, setSuggestions] = d2([]);
    const [searchingLoc, setSearchingLoc] = d2(false);
    const [resolvingLoc, setResolvingLoc] = d2(false);
    const [searchFeedback, setSearchFeedback] = d2(null);
    const [moreOpen, setMoreOpen] = d2(false);
    const lookupSeqRef = A2(0);
    const update = (key, value) => {
      onChangeFilters({ ...filters, [key]: value });
    };
    const toggleArea = (key, area) => {
      const prev = filters[key];
      const next = prev.includes(area) ? prev.filter((x2) => x2 !== area) : [...prev, area];
      update(key, next);
    };
    const toggleServerFacet = (key) => {
      onChangeFilters({
        ...filters,
        serverFacets: {
          ...filters.serverFacets,
          [key]: !filters.serverFacets[key]
        }
      });
    };
    async function handleLookup(rawQuery) {
      const q3 = rawQuery.trim();
      if (!q3) return;
      const seq = ++lookupSeqRef.current;
      setSearchingLoc(true);
      setSearchFeedback(null);
      try {
        const res = await onSearchSuggestions(q3);
        if (seq !== lookupSeqRef.current) return;
        setSuggestions(res);
        if (res.length === 0) {
          setSearchFeedback("No places found. Try including city name (e.g. 'Kharadi, Pune').");
        }
      } catch (err) {
        if (seq !== lookupSeqRef.current) return;
        setSuggestions([]);
        setSearchFeedback(err instanceof Error ? err.message : "Place search failed.");
      } finally {
        if (seq === lookupSeqRef.current) {
          setSearchingLoc(false);
        }
      }
    }
    h2(() => {
      if (!editingTarget) return;
      const q3 = query.trim();
      if (q3.length < 3) return;
      const timer = window.setTimeout(() => {
        void handleLookup(q3);
      }, 450);
      return () => window.clearTimeout(timer);
    }, [query, editingTarget]);
    const activeServerFacetCount = TIER_B_FACETS.filter((f4) => filters.serverFacets[f4.key]).length;
    const moreBadgeCount = activeServerFacetCount;
    const openEditor = (target) => {
      setEditingTarget((prev) => prev === target ? null : target);
      setSuggestions([]);
      setSearchFeedback(null);
      setQuery("");
    };
    return /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "12px" }, children: [
      /* @__PURE__ */ u3("div", { class: "bbc-section", children: [
        /* @__PURE__ */ u3("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ u3("span", { class: "bbc-section-title", children: "Your Stops" }),
          hasCustomAnchors && /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn bbc-btn-xs", onClick: onResetAnchors, children: "Reset" })
        ] }),
        /* @__PURE__ */ u3(
          StopRow,
          {
            label: "Pickup",
            dotColor: "#22c55e",
            anchorName: originAnchor?.name,
            isPinActive: pinMode === "origin",
            isEditActive: editingTarget === "origin",
            onTogglePin: () => onTogglePinMode("origin"),
            onToggleEdit: () => openEditor("origin")
          }
        ),
        /* @__PURE__ */ u3(
          StopRow,
          {
            label: "Dropoff",
            dotColor: "#3b82f6",
            anchorName: destAnchor?.name,
            isPinActive: pinMode === "destination",
            isEditActive: editingTarget === "destination",
            onTogglePin: () => onTogglePinMode("destination"),
            onToggleEdit: () => openEditor("destination")
          }
        ),
        editingTarget && /* @__PURE__ */ u3("div", { style: { marginTop: "4px" }, children: [
          /* @__PURE__ */ u3("div", { style: { display: "flex", gap: "6px" }, children: [
            /* @__PURE__ */ u3(
              "input",
              {
                type: "text",
                class: "bbc-input",
                placeholder: `Search ${editingTarget} (e.g. Juinagar, Navi Mumbai)...`,
                value: query,
                onInput: (e3) => {
                  e3.stopPropagation();
                  setQuery(e3.target.value);
                },
                onKeyDown: (e3) => {
                  e3.stopPropagation();
                  if (e3.key === "Enter") {
                    e3.preventDefault();
                    void handleLookup(query);
                  }
                },
                onKeyUp: (e3) => e3.stopPropagation(),
                onKeyPress: (e3) => e3.stopPropagation()
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "bbc-btn bbc-btn-sm bbc-btn-primary",
                disabled: searchingLoc || resolvingLoc,
                onClick: () => void handleLookup(query),
                children: searchingLoc ? "..." : "Go"
              }
            )
          ] }),
          searchFeedback && /* @__PURE__ */ u3("div", { style: { marginTop: "5px", fontSize: "11px", color: "#b91c1c" }, children: searchFeedback }),
          resolvingLoc && /* @__PURE__ */ u3("div", { style: { marginTop: "5px", fontSize: "11px", color: "#0369a1" }, children: "Resolving coordinates..." }),
          suggestions.length > 0 && /* @__PURE__ */ u3("div", { children: [
            /* @__PURE__ */ u3("div", { style: { marginTop: "6px", fontSize: "11px", fontWeight: 600, color: "#475569" }, children: "Click a result to move your pin:" }),
            /* @__PURE__ */ u3("ul", { class: "bbc-suggestions", children: suggestions.map((s3) => /* @__PURE__ */ u3(
              "li",
              {
                class: "bbc-suggestion-item",
                onClick: async () => {
                  setResolvingLoc(true);
                  setSearchFeedback(null);
                  try {
                    await onSelectSuggestion(editingTarget, s3);
                    setEditingTarget(null);
                    setSuggestions([]);
                  } catch (err) {
                    setSearchFeedback(
                      err instanceof Error ? err.message : "Could not resolve location."
                    );
                  } finally {
                    setResolvingLoc(false);
                  }
                },
                children: [
                  /* @__PURE__ */ u3("strong", { children: s3.mainText }),
                  s3.secondaryText ? ` \u2014 ${s3.secondaryText}` : "",
                  s3.coordinates ? " (OSM)" : ""
                ]
              },
              s3.id
            )) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-section", children: [
        /* @__PURE__ */ u3("span", { class: "bbc-section-title", children: "Distance Limits" }),
        /* @__PURE__ */ u3(
          DistanceSlider,
          {
            label: "Max from Pickup",
            valueKm: filters.maxPickupKm,
            onChangeKm: (val) => update("maxPickupKm", val)
          }
        ),
        /* @__PURE__ */ u3(
          DistanceSlider,
          {
            label: "Max from Dropoff",
            valueKm: filters.maxDropoffKm,
            onChangeKm: (val) => update("maxDropoffKm", val)
          }
        ),
        /* @__PURE__ */ u3("div", { class: "bbc-chip-group", children: QUICK_RADIUS_OPTIONS.map((opt) => /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-chip ${filters.maxPickupKm === opt.value && filters.maxDropoffKm === opt.value ? "active" : ""}`,
            onClick: () => onChangeFilters({
              ...filters,
              maxPickupKm: opt.value,
              maxDropoffKm: opt.value
            }),
            children: opt.value === null ? "Any" : `\u2264 ${opt.label}`
          },
          opt.label
        )) })
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-section", children: [
        /* @__PURE__ */ u3("span", { class: "bbc-section-title", children: "Filter by Area & Address" }),
        /* @__PURE__ */ u3(
          AreaFilterGroup,
          {
            title: "Source Areas",
            options: departureAreas,
            selected: filters.selectedDepartureAreas,
            addressQuery: filters.departureAddressQuery,
            addressPlaceholder: "Filter source area or loaded address...",
            onToggleArea: (area) => toggleArea("selectedDepartureAreas", area),
            onClearAreas: () => update("selectedDepartureAreas", []),
            onChangeAddressQuery: (val) => update("departureAddressQuery", val)
          }
        ),
        /* @__PURE__ */ u3(
          AreaFilterGroup,
          {
            title: "Destination Areas",
            options: arrivalAreas,
            selected: filters.selectedArrivalAreas,
            addressQuery: filters.arrivalAddressQuery,
            addressPlaceholder: "Filter destination area or loaded address...",
            onToggleArea: (area) => toggleArea("selectedArrivalAreas", area),
            onClearAreas: () => update("selectedArrivalAreas", []),
            onChangeAddressQuery: (val) => update("arrivalAddressQuery", val)
          }
        ),
        /* @__PURE__ */ u3("div", { class: "bbc-address-hint", children: [
          /* @__PURE__ */ u3("span", { children: [
            "Exact driver addresses come from loaded routes (",
            routesCachedCount,
            " loaded)."
          ] }),
          canFetchMoreRoutes && /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-link-btn",
              disabled: isBatchFetchingRoutes,
              onClick: onBatchFetchRoutes,
              children: isBatchFetchingRoutes ? "Fetching..." : "Load Next 5"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-section", children: [
        /* @__PURE__ */ u3("span", { class: "bbc-section-title", children: "Preferences & Amenities" }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "4px" }, children: [
          /* @__PURE__ */ u3("label", { style: { fontSize: "12px", fontWeight: 600, color: "#334155" }, children: "Sort by" }),
          /* @__PURE__ */ u3(
            "select",
            {
              class: "bbc-select",
              value: filters.sortBy,
              onChange: (e3) => update("sortBy", e3.target.value),
              children: [
                /* @__PURE__ */ u3("option", { value: "COMBINED", children: "Closest to both stops" }),
                /* @__PURE__ */ u3("option", { value: "PICKUP_DIST", children: "Closest pickup" }),
                /* @__PURE__ */ u3("option", { value: "DROPOFF_DIST", children: "Closest dropoff" }),
                /* @__PURE__ */ u3("option", { value: "MAX_ENDPOINT", children: "Minimize worst end" }),
                /* @__PURE__ */ u3("option", { value: "DEPARTURE_TIME", children: "Earliest departure" }),
                /* @__PURE__ */ u3("option", { value: "PRICE", children: "Lowest price" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }, children: [
          /* @__PURE__ */ u3(
            "label",
            {
              htmlFor: "bbc-max-price-input",
              style: { fontSize: "12px", fontWeight: 600, color: "#334155" },
              children: "Max Price (\u20B9)"
            }
          ),
          /* @__PURE__ */ u3("div", { style: { display: "flex", alignItems: "center", gap: "4px" }, children: [
            /* @__PURE__ */ u3(
              "input",
              {
                id: "bbc-max-price-input",
                type: "number",
                min: "0",
                step: "10",
                class: "bbc-input bbc-input-sm",
                style: { width: "105px" },
                placeholder: "No limit",
                value: filters.maxPrice ?? "",
                onInput: (e3) => {
                  e3.stopPropagation();
                  const raw = e3.target.value.trim();
                  update("maxPrice", raw === "" ? null : Number(raw));
                },
                onKeyDown: (e3) => e3.stopPropagation(),
                onKeyUp: (e3) => e3.stopPropagation(),
                onKeyPress: (e3) => e3.stopPropagation()
              }
            ),
            filters.maxPrice !== null && /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "bbc-btn bbc-btn-xs",
                title: "Clear max price",
                onClick: () => update("maxPrice", null),
                children: "\u2715"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "4px" }, children: [
          /* @__PURE__ */ u3("span", { style: { fontSize: "12px", fontWeight: 600, color: "#334155" }, children: "Ride options" }),
          /* @__PURE__ */ u3("div", { class: "bbc-chip-group", children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `bbc-chip ${filters.acOnly ? "active" : ""}`,
                onClick: () => update("acOnly", !filters.acOnly),
                children: "\u2744\uFE0F AC"
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `bbc-chip ${filters.max2BackOnly ? "active" : ""}`,
                onClick: () => update("max2BackOnly", !filters.max2BackOnly),
                children: "\u{1FA91} Max 2 back"
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `bbc-chip ${filters.instantBookingOnly ? "active" : ""}`,
                onClick: () => update("instantBookingOnly", !filters.instantBookingOnly),
                children: "\u26A1 Instant Book"
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `bbc-chip ${filters.verifiedOnly ? "active" : ""}`,
                onClick: () => update("verifiedOnly", !filters.verifiedOnly),
                children: "\u2713 Verified"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "4px" }, children: [
          /* @__PURE__ */ u3("span", { style: { fontSize: "12px", fontWeight: 600, color: "#334155" }, children: "Departure time" }),
          /* @__PURE__ */ u3("div", { class: "bbc-chip-group", children: TIME_WINDOW_PILLS.map((tw) => /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: `bbc-chip ${filters.timeWindow === tw.value ? "active" : ""}`,
              onClick: () => update("timeWindow", tw.value),
              children: tw.label
            },
            tw.value
          )) })
        ] }),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "bbc-more-toggle",
            "aria-expanded": moreOpen,
            onClick: () => setMoreOpen((prev) => !prev),
            children: [
              /* @__PURE__ */ u3("span", { children: [
                moreOpen ? "\u25BE" : "\u25B8",
                " More Filters",
                moreBadgeCount > 0 ? ` (${moreBadgeCount} active)` : ""
              ] }),
              isLoadingFacet && /* @__PURE__ */ u3("span", { class: "bbc-pill bbc-pill-blue", children: "Syncing..." })
            ]
          }
        ),
        moreOpen && /* @__PURE__ */ u3("div", { class: "bbc-more-body", children: [
          /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "4px" }, children: [
            /* @__PURE__ */ u3("span", { style: { fontSize: "11px", fontWeight: 600, color: "#475569" }, children: "Extra BlaBlaCar options (fetches 1 request):" }),
            /* @__PURE__ */ u3("div", { class: "bbc-chip-group", children: TIER_B_FACETS.map((facet) => /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `bbc-chip ${filters.serverFacets[facet.key] ? "active" : ""}`,
                onClick: () => toggleServerFacet(facet.key),
                children: facet.label
              },
              facet.key
            )) })
          ] }),
          /* @__PURE__ */ u3(
            "div",
            {
              style: {
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                paddingTop: "4px",
                borderTop: "1px dashed #cbd5e1"
              },
              children: [
                /* @__PURE__ */ u3("label", { class: "bbc-check-row", style: { fontSize: "12px" }, children: [
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      type: "checkbox",
                      checked: filters.useCorridorMatch,
                      onChange: (e3) => update("useCorridorMatch", e3.target.checked)
                    }
                  ),
                  /* @__PURE__ */ u3("span", { children: "Match pass-through routes" })
                ] }),
                /* @__PURE__ */ u3("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" }, children: [
                  /* @__PURE__ */ u3(
                    "button",
                    {
                      type: "button",
                      class: "bbc-btn bbc-btn-xs",
                      disabled: isBatchFetchingRoutes || !canFetchMoreRoutes,
                      onClick: onBatchFetchRoutes,
                      title: "Politely fetches exact BlaBlaCar routes & addresses for top 5 visible rides.",
                      children: isBatchFetchingRoutes ? "Fetching..." : "Preview Top 5 Routes"
                    }
                  ),
                  /* @__PURE__ */ u3(
                    "button",
                    {
                      type: "button",
                      class: "bbc-btn bbc-btn-xs",
                      disabled: isScanningCorridor || corridorCandidatesCount === 0,
                      onClick: onScanCorridorRoutes,
                      children: isScanningCorridor ? "Checking..." : `Check Next 8 On-Route (${corridorCandidatesCount})`
                    }
                  )
                ] })
              ]
            }
          )
        ] })
      ] })
    ] });
  }

  // src/ui/components/RouteMap.tsx
  var import_leaflet = __toESM(require_leaflet_src(), 1);
  var ROUTE_COLORS = ["#0284c7", "#7c3aed", "#059669", "#d97706", "#db2777"];
  function clipText(text, maxLen = 48) {
    return text.length > maxLen ? `${text.slice(0, maxLen - 1)}\u2026` : text;
  }
  function buildTripTooltipEl(trip, focus) {
    const fromBase = trip.departure.secondaryLocation ? `${trip.departure.location}, ${trip.departure.secondaryLocation}` : trip.departure.location;
    const toBase = trip.arrival.secondaryLocation ? `${trip.arrival.location}, ${trip.arrival.secondaryLocation}` : trip.arrival.location;
    const fromLabel = trip.pickupAddress && !trip.pickupAddress.toLowerCase().includes(trip.departure.location.toLowerCase()) ? clipText(`${fromBase} \xB7 ${trip.pickupAddress}`, 56) : clipText(trip.pickupAddress || fromBase, 56);
    const toLabel = trip.dropoffAddress && !trip.dropoffAddress.toLowerCase().includes(trip.arrival.location.toLowerCase()) ? clipText(`${toBase} \xB7 ${trip.dropoffAddress}`, 56) : clipText(trip.dropoffAddress || toBase, 56);
    const box = document.createElement("div");
    box.style.lineHeight = "1.35";
    const title = document.createElement("div");
    title.style.fontWeight = "700";
    title.textContent = `${fromLabel} \u2192 ${toLabel}`;
    const sub = document.createElement("div");
    sub.style.fontSize = "11px";
    const baseMeta = `${trip.driver.name} \xB7 ${trip.departure.time}\u2192${trip.arrival.time} \xB7 ${trip.priceFormatted}`;
    if (focus === "pickup") {
      sub.textContent = `${baseMeta} (${formatDistanceKm(trip.pickupDistanceKm)} from pickup)`;
    } else if (focus === "dropoff") {
      sub.textContent = `${baseMeta} (${formatDistanceKm(trip.dropoffDistanceKm)} from dropoff)`;
    } else {
      sub.textContent = baseMeta;
    }
    box.appendChild(title);
    box.appendChild(sub);
    return box;
  }
  function RouteMap({
    originAnchor,
    destAnchor,
    maxPickupKm,
    maxDropoffKm,
    trips,
    selectedTripId,
    routesById,
    pinMode,
    onSelectTrip,
    onMapPickAnchor
  }) {
    const containerRef = A2(null);
    const mapRef = A2(null);
    const layerGroupRef = A2(null);
    const hasFitBoundsRef = A2(false);
    const pinModeRef = A2(pinMode);
    pinModeRef.current = pinMode;
    const originAnchorRef = A2(originAnchor);
    originAnchorRef.current = originAnchor;
    const destAnchorRef = A2(destAnchor);
    destAnchorRef.current = destAnchor;
    const onPickRef = A2(onMapPickAnchor);
    onPickRef.current = onMapPickAnchor;
    h2(() => {
      const el = containerRef.current;
      if (!el) return;
      const map = import_leaflet.default.map(el, {
        zoomControl: true,
        attributionControl: true,
        preferCanvas: true,
        renderer: import_leaflet.default.canvas({ padding: 0.5, tolerance: 10 })
      }).setView([18.85, 73.4], 9);
      import_leaflet.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18
      }).addTo(map);
      const group = import_leaflet.default.layerGroup().addTo(map);
      mapRef.current = map;
      layerGroupRef.current = group;
      map.on("click", (evt) => {
        if (pinModeRef.current !== "none") {
          onPickRef.current(pinModeRef.current, {
            latitude: evt.latlng.lat,
            longitude: evt.latlng.lng
          });
        }
      });
      const ro = new ResizeObserver(() => {
        map.invalidateSize();
        if (!hasFitBoundsRef.current && el.clientWidth > 0 && el.clientHeight > 0) {
          const pts = [];
          if (originAnchorRef.current) {
            pts.push([
              originAnchorRef.current.coordinates.latitude,
              originAnchorRef.current.coordinates.longitude
            ]);
          }
          if (destAnchorRef.current) {
            pts.push([
              destAnchorRef.current.coordinates.latitude,
              destAnchorRef.current.coordinates.longitude
            ]);
          }
          if (pts.length >= 2) {
            map.fitBounds(import_leaflet.default.latLngBounds(pts), { padding: [36, 36], maxZoom: 12 });
            hasFitBoundsRef.current = true;
          }
        }
      });
      ro.observe(el);
      return () => {
        ro.disconnect();
        map.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
        hasFitBoundsRef.current = false;
      };
    }, []);
    h2(() => {
      const el = containerRef.current;
      if (!el) return;
      el.style.cursor = pinMode !== "none" ? "crosshair" : "";
    }, [pinMode]);
    h2(() => {
      const map = mapRef.current;
      const group = layerGroupRef.current;
      if (!map || !group) return;
      group.clearLayers();
      const boundsPoints = [];
      if (originAnchor) {
        const c3 = [
          originAnchor.coordinates.latitude,
          originAnchor.coordinates.longitude
        ];
        boundsPoints.push(c3);
        if (maxPickupKm !== null) {
          import_leaflet.default.circle(c3, {
            radius: maxPickupKm * 1e3,
            color: "#16a34a",
            weight: 1.5,
            fillColor: "#22c55e",
            fillOpacity: 0.08,
            dashArray: "5 5"
          }).addTo(group);
        }
        import_leaflet.default.circleMarker(c3, {
          radius: 8,
          color: "#14532d",
          weight: 2,
          fillColor: "#22c55e",
          fillOpacity: 1
        }).bindTooltip(`Pickup: ${originAnchor.name} (${formatRadiusLimit(maxPickupKm)})`, {
          direction: "top"
        }).addTo(group);
      }
      if (destAnchor) {
        const c3 = [
          destAnchor.coordinates.latitude,
          destAnchor.coordinates.longitude
        ];
        boundsPoints.push(c3);
        if (maxDropoffKm !== null) {
          import_leaflet.default.circle(c3, {
            radius: maxDropoffKm * 1e3,
            color: "#2563eb",
            weight: 1.5,
            fillColor: "#3b82f6",
            fillOpacity: 0.08,
            dashArray: "5 5"
          }).addTo(group);
        }
        import_leaflet.default.circleMarker(c3, {
          radius: 8,
          color: "#1e3a8a",
          weight: 2,
          fillColor: "#3b82f6",
          fillOpacity: 1
        }).bindTooltip(`Dropoff: ${destAnchor.name} (${formatRadiusLimit(maxDropoffKm)})`, {
          direction: "top"
        }).addTo(group);
      }
      const visibleTrips = trips.slice(0, 400);
      const orderedEntries = visibleTrips.map((trip, idx) => ({ trip, idx, isSelected: trip.id === selectedTripId })).sort((a3, b2) => Number(a3.isSelected) - Number(b2.isSelected));
      const hasSelection = orderedEntries.some((entry) => entry.isSelected);
      for (const { trip, idx, isSelected } of orderedEntries) {
        const depLatLng = [
          trip.departure.coordinates.latitude,
          trip.departure.coordinates.longitude
        ];
        const arrLatLng = [
          trip.arrival.coordinates.latitude,
          trip.arrival.coordinates.longitude
        ];
        boundsPoints.push(depLatLng, arrLatLng);
        const route = routesById.get(trip.id);
        const color = isSelected ? "#e11d48" : ROUTE_COLORS[idx % ROUTE_COLORS.length];
        if (route && route.decodedPath.length > 1) {
          const latLngs = route.decodedPath.map((pt) => [
            pt.latitude,
            pt.longitude
          ]);
          if (isSelected) {
            import_leaflet.default.polyline(latLngs, {
              color: "#ffffff",
              weight: 8,
              opacity: 0.9
            }).addTo(group);
          }
          const line = import_leaflet.default.polyline(latLngs, {
            color,
            weight: isSelected ? 5 : 3,
            opacity: isSelected ? 0.98 : hasSelection ? 0.35 : 0.7
          }).bindTooltip(buildTripTooltipEl(trip, "route"), { sticky: true }).on("click", () => onSelectTrip(trip)).addTo(group);
          if (isSelected) line.bringToFront();
          for (const pin of route.pins) {
            import_leaflet.default.circleMarker([pin.coordinates.latitude, pin.coordinates.longitude], {
              radius: isSelected ? 5 : 4,
              color: "#ffffff",
              weight: 1.5,
              fillColor: color,
              fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9
            }).bindTooltip(
              `${trip.departure.location} \u2192 ${trip.arrival.location} \xB7 ${pin.city}: ${pin.address}`,
              { direction: "top" }
            ).on("click", () => onSelectTrip(trip)).addTo(group);
          }
        } else if (isSelected) {
          import_leaflet.default.polyline([depLatLng, arrLatLng], {
            color: "#e11d48",
            weight: 2.5,
            dashArray: "6 6",
            opacity: 0.8
          }).addTo(group);
        }
        const depMarker = import_leaflet.default.circleMarker(depLatLng, {
          radius: isSelected ? 7 : 5,
          color: "#ffffff",
          weight: 1.5,
          fillColor: isSelected ? "#e11d48" : "#16a34a",
          fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9
        });
        depMarker.bindTooltip(buildTripTooltipEl(trip, "pickup"), { direction: "top" }).on("click", () => onSelectTrip(trip)).addTo(group);
        const arrMarker = import_leaflet.default.circleMarker(arrLatLng, {
          radius: isSelected ? 7 : 5,
          color: "#ffffff",
          weight: 1.5,
          fillColor: isSelected ? "#e11d48" : "#2563eb",
          fillOpacity: isSelected ? 1 : hasSelection ? 0.55 : 0.9
        });
        arrMarker.bindTooltip(buildTripTooltipEl(trip, "dropoff"), { direction: "top" }).on("click", () => onSelectTrip(trip)).addTo(group);
      }
      const el = containerRef.current;
      if (!hasFitBoundsRef.current && boundsPoints.length >= 2 && el && el.clientWidth > 0 && el.clientHeight > 0) {
        map.fitBounds(import_leaflet.default.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 12 });
        hasFitBoundsRef.current = true;
      }
    }, [
      originAnchor,
      destAnchor,
      maxPickupKm,
      maxDropoffKm,
      trips,
      selectedTripId,
      routesById,
      onSelectTrip
    ]);
    function handleFitRoute() {
      const map = mapRef.current;
      if (!map) return;
      const pts = [];
      if (originAnchor) {
        pts.push([originAnchor.coordinates.latitude, originAnchor.coordinates.longitude]);
      }
      if (destAnchor) {
        pts.push([destAnchor.coordinates.latitude, destAnchor.coordinates.longitude]);
      }
      if (pts.length >= 2) {
        map.fitBounds(import_leaflet.default.latLngBounds(pts), { padding: [40, 40], maxZoom: 13 });
      }
    }
    return /* @__PURE__ */ u3("div", { style: { position: "relative", width: "100%", height: "100%" }, children: [
      /* @__PURE__ */ u3("div", { ref: containerRef, class: "bbc-map-container" }),
      /* @__PURE__ */ u3("div", { class: "bbc-map-toolbar", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn bbc-btn-sm", onClick: handleFitRoute, children: "Fit Route Bounds" }),
        pinMode !== "none" && /* @__PURE__ */ u3("span", { class: "bbc-pill bbc-pill-amber", children: [
          "Click anywhere on map to place ",
          pinMode,
          " pin"
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-map-legend", children: [
        /* @__PURE__ */ u3("span", { children: [
          /* @__PURE__ */ u3("i", { class: "bbc-dot", style: { background: "#22c55e" } }),
          "Pickup"
        ] }),
        /* @__PURE__ */ u3("span", { children: [
          /* @__PURE__ */ u3("i", { class: "bbc-dot", style: { background: "#3b82f6" } }),
          "Dropoff"
        ] }),
        /* @__PURE__ */ u3("span", { children: [
          /* @__PURE__ */ u3("span", { style: { color: "#e11d48", fontWeight: 700, marginRight: "4px" }, children: "\u2501\u2501" }),
          "BlaBlaCar Route"
        ] })
      ] })
    ] });
  }

  // src/ui/components/TripList.tsx
  function TripCard({
    trip,
    isSelected,
    route,
    isLoadingRoute,
    isPreview = false,
    cardRef,
    onSelectTrip,
    onFetchRoute,
    onOpenExternalUrl
  }) {
    const hasCorridor = trip.corridorPickupKm !== null && trip.corridorDropoffKm !== null && trip.corridorForward === true;
    const promotedViaCorridor = hasCorridor && (trip.corridorPickupKm < trip.pickupDistanceKm - 0.5 || trip.corridorDropoffKm < trip.dropoffDistanceKm - 0.5);
    const showPickupAddress = trip.pickupAddress && trip.pickupAddress.toLowerCase() !== trip.departure.location.toLowerCase();
    const showDropoffAddress = trip.dropoffAddress && trip.dropoffAddress.toLowerCase() !== trip.arrival.location.toLowerCase();
    return /* @__PURE__ */ u3(
      "div",
      {
        ref: cardRef,
        class: `bbc-card ${isSelected ? "selected" : ""} ${isPreview ? "bbc-card-preview" : ""}`,
        onClick: () => onSelectTrip(trip),
        children: [
          /* @__PURE__ */ u3("div", { class: "bbc-card-top", children: [
            /* @__PURE__ */ u3("div", { class: "bbc-time-line", children: [
              /* @__PURE__ */ u3("span", { class: "bbc-times", children: trip.departure.time }),
              /* @__PURE__ */ u3("span", { class: "bbc-duration-track", children: [
                "\u2500\u2500 ",
                trip.durationLabel || "trip",
                " \u2500\u2500\u25B6"
              ] }),
              /* @__PURE__ */ u3("span", { class: "bbc-times", children: trip.arrival.time })
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-price", children: trip.priceFormatted })
          ] }),
          /* @__PURE__ */ u3("div", { class: "bbc-endpoints", children: [
            /* @__PURE__ */ u3("div", { class: "bbc-ep-row", children: [
              /* @__PURE__ */ u3("span", { class: "bbc-ep-name", children: [
                "\u25CF ",
                trip.departure.location,
                trip.departure.secondaryLocation ? `, ${trip.departure.secondaryLocation}` : ""
              ] }),
              /* @__PURE__ */ u3("span", { class: "bbc-dist-badge bbc-dist-origin", title: "Distance from your pickup point", children: formatDistanceKm(trip.pickupDistanceKm) })
            ] }),
            showPickupAddress && /* @__PURE__ */ u3("div", { class: "bbc-loaded-address", title: trip.pickupAddress, children: [
              "\u{1F4CD} ",
              trip.pickupAddress
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-ep-row", children: [
              /* @__PURE__ */ u3("span", { class: "bbc-ep-name", children: [
                "\u25A0 ",
                trip.arrival.location,
                trip.arrival.secondaryLocation ? `, ${trip.arrival.secondaryLocation}` : ""
              ] }),
              /* @__PURE__ */ u3("span", { class: "bbc-dist-badge bbc-dist-dest", title: "Distance from your dropoff point", children: formatDistanceKm(trip.dropoffDistanceKm) })
            ] }),
            showDropoffAddress && /* @__PURE__ */ u3("div", { class: "bbc-loaded-address", title: trip.dropoffAddress, children: [
              "\u{1F3C1} ",
              trip.dropoffAddress
            ] }),
            promotedViaCorridor && /* @__PURE__ */ u3("div", { class: "bbc-corridor-strip", children: [
              "\u2728 Passes ",
              formatDistanceKm(trip.corridorPickupKm),
              " /",
              " ",
              formatDistanceKm(trip.corridorDropoffKm),
              " from your stops (trip listed from",
              " ",
              trip.departure.location,
              ")"
            ] }),
            !promotedViaCorridor && hasCorridor && /* @__PURE__ */ u3("div", { class: "bbc-ep-row", style: { marginTop: "2px" }, children: [
              /* @__PURE__ */ u3("span", { style: { color: "#5b21b6", fontSize: "11px", fontWeight: 600 }, children: "Exact BlaBlaCar route verified:" }),
              /* @__PURE__ */ u3("span", { class: "bbc-dist-badge bbc-dist-corridor", children: [
                formatDistanceKm(trip.corridorPickupKm),
                " /",
                " ",
                formatDistanceKm(trip.corridorDropoffKm)
              ] })
            ] }),
            isPreview && !hasCorridor && /* @__PURE__ */ u3("div", { class: "bbc-preview-note", children: "Outside endpoint radius \u2014 likely passes along highway (click Verify to check exact BlaBlaCar route)" })
          ] }),
          /* @__PURE__ */ u3("div", { class: "bbc-card-footer", children: [
            /* @__PURE__ */ u3("div", { class: "bbc-driver", children: [
              trip.driver.avatarUrl && /* @__PURE__ */ u3("img", { class: "bbc-avatar", src: trip.driver.avatarUrl, alt: "", loading: "lazy" }),
              /* @__PURE__ */ u3("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: [
                trip.driver.name,
                trip.driver.rating !== null ? ` \xB7 \u2605 ${trip.driver.rating.toFixed(1)}` : "",
                trip.hasVerifiedDriver ? " \u2713" : ""
              ] }),
              /* @__PURE__ */ u3("span", { class: "bbc-amenity-icons", children: [
                trip.hasAirConditioning && /* @__PURE__ */ u3("span", { title: "Air conditioning", children: "\u2744\uFE0F" }),
                trip.hasMax2InBack && /* @__PURE__ */ u3("span", { title: "Max. 2 in the back", children: "\u{1FA91}2" }),
                trip.hasInstantBooking && /* @__PURE__ */ u3("span", { title: "Instant Booking", children: "\u26A1" })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-card-actions", onClick: (e3) => e3.stopPropagation(), children: [
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: `bbc-btn bbc-btn-sm ${route ? "bbc-btn-route-ready" : ""}`,
                  disabled: isLoadingRoute,
                  onClick: () => onFetchRoute(trip),
                  children: isLoadingRoute ? "..." : route ? "\u2713 Route" : isPreview ? "Verify Route" : "Route"
                }
              ),
              /* @__PURE__ */ u3(
                "a",
                {
                  class: "bbc-btn bbc-btn-sm bbc-btn-primary",
                  href: trip.tripUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  onClick: onOpenExternalUrl ? (e3) => {
                    e3.preventDefault();
                    onOpenExternalUrl(trip.tripUrl);
                  } : void 0,
                  children: "Book \u2197"
                }
              )
            ] })
          ] })
        ]
      }
    );
  }
  function TripList({
    trips,
    selectedTripId,
    scrollToSelectedToken,
    isListVisible,
    routesById,
    loadingRouteIds,
    corridorCandidates,
    pickupOnlyCount,
    dropoffOnlyCount,
    isScanningCorridor,
    isLoadingInitial,
    isLoadingFacet,
    canFetchMoreRoutes,
    isBatchFetchingRoutes,
    hasAddressFilter,
    onSelectTrip,
    onFetchRoute,
    onOpenExternalUrl,
    onScanCorridorRoutes,
    onBatchFetchRoutes,
    onWidenRadius,
    onShowAnyRadius
  }) {
    const [showNearbyPreview, setShowNearbyPreview] = d2(false);
    const cardElsRef = A2(/* @__PURE__ */ new Map());
    const lastScrolledTokenRef = A2(0);
    h2(() => {
      if (scrollToSelectedToken <= 0 || scrollToSelectedToken === lastScrolledTokenRef.current || !selectedTripId) {
        return;
      }
      const cardEl = cardElsRef.current.get(selectedTripId);
      if (cardEl && cardEl.offsetParent !== null) {
        lastScrolledTokenRef.current = scrollToSelectedToken;
        cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, [scrollToSelectedToken, selectedTripId, isListVisible, trips]);
    if (isLoadingInitial && trips.length === 0) {
      return /* @__PURE__ */ u3("div", { class: "bbc-empty", children: [
        /* @__PURE__ */ u3("p", { style: { margin: "0 0 6px", fontWeight: 700 }, children: "Loading all available rides..." }),
        /* @__PURE__ */ u3("p", { style: { margin: 0, color: "#64748b" }, children: "Fetching the full corridor map from BlaBlaCar in 1 clean request." })
      ] });
    }
    const previewTrips = corridorCandidates.slice(0, 25);
    if (trips.length === 0) {
      return /* @__PURE__ */ u3(S, { children: [
        /* @__PURE__ */ u3("div", { class: "bbc-empty", children: [
          /* @__PURE__ */ u3("p", { style: { margin: "0 0 8px", fontWeight: 700 }, children: isLoadingFacet ? "Fetching rides matching your selected options..." : hasAddressFilter ? "No loaded rides match your distance, area, and address filters." : "No rides start and end within both distance limits." }),
          !isLoadingFacet && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3("p", { style: { margin: "0 0 10px", color: "#475569", fontSize: "12px" }, children: [
              /* @__PURE__ */ u3("strong", { children: pickupOnlyCount }),
              " match your Pickup alone \xB7",
              " ",
              /* @__PURE__ */ u3("strong", { children: dropoffOnlyCount }),
              " match your Dropoff alone \xB7",
              " ",
              /* @__PURE__ */ u3("strong", { children: corridorCandidates.length }),
              " likely pass nearby on route"
            ] }),
            /* @__PURE__ */ u3("div", { style: { display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }, children: [
              corridorCandidates.length > 0 && /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "bbc-btn bbc-btn-primary",
                  disabled: isScanningCorridor,
                  onClick: onScanCorridorRoutes,
                  children: isScanningCorridor ? "Checking routes..." : `Check Next 8 On-Route (${corridorCandidates.length} candidates)`
                }
              ),
              corridorCandidates.length > 0 && /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "bbc-btn",
                  onClick: () => setShowNearbyPreview((prev) => !prev),
                  children: showNearbyPreview ? "Hide Nearby Preview" : `Preview Nearby / Corridor (${corridorCandidates.length}, 0 req)`
                }
              ),
              /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn", onClick: onWidenRadius, children: "Widen to 12 km" }),
              /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn", onClick: onShowAnyRadius, children: "Show Any (\u221E)" })
            ] })
          ] })
        ] }),
        showNearbyPreview && previewTrips.length > 0 && /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "8px" }, children: [
          /* @__PURE__ */ u3("div", { class: "bbc-preview-header", children: [
            "Top ",
            previewTrips.length,
            " Nearby / On-Route Candidates (unverified endpoints \u2014 0 extra requests)"
          ] }),
          previewTrips.map((trip) => /* @__PURE__ */ u3(
            TripCard,
            {
              trip,
              isSelected: trip.id === selectedTripId,
              route: routesById.get(trip.id),
              isLoadingRoute: loadingRouteIds.has(trip.id),
              isPreview: true,
              onSelectTrip,
              onFetchRoute,
              onOpenExternalUrl
            },
            `preview-${trip.id}`
          ))
        ] })
      ] });
    }
    return /* @__PURE__ */ u3(S, { children: [
      isLoadingFacet && /* @__PURE__ */ u3("div", { class: "bbc-loading-banner", children: "Updating rides for extra BlaBlaCar filters..." }),
      hasAddressFilter && canFetchMoreRoutes && /* @__PURE__ */ u3("div", { class: "bbc-preview-header", style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }, children: [
        /* @__PURE__ */ u3("span", { children: "Tip: Driver street addresses load per route." }),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "bbc-btn bbc-btn-xs bbc-btn-primary",
            disabled: isBatchFetchingRoutes,
            onClick: onBatchFetchRoutes,
            children: isBatchFetchingRoutes ? "Fetching..." : "Load Next 5 Addresses"
          }
        )
      ] }),
      trips.map((trip) => /* @__PURE__ */ u3(
        TripCard,
        {
          trip,
          isSelected: trip.id === selectedTripId,
          route: routesById.get(trip.id),
          isLoadingRoute: loadingRouteIds.has(trip.id),
          cardRef: (el) => {
            if (el) cardElsRef.current.set(trip.id, el);
            else cardElsRef.current.delete(trip.id);
          },
          onSelectTrip,
          onFetchRoute,
          onOpenExternalUrl
        },
        trip.id
      )),
      corridorCandidates.length > 0 && /* @__PURE__ */ u3("div", { class: "bbc-onroute-card", children: [
        /* @__PURE__ */ u3("div", { style: { fontSize: "12px", fontWeight: 700, color: "#0f172a" }, children: [
          "Want more rides passing near your stops? (",
          corridorCandidates.length,
          " candidates)"
        ] }),
        /* @__PURE__ */ u3("div", { style: { fontSize: "11px", color: "#475569", lineHeight: 1.4 }, children: "Checks exact BlaBlaCar routes for drivers starting nearby (+8 km) or earlier on the highway (e.g., Borivali/Goregaon) who pass near your pickup and dropoff." }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" }, children: [
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-sm bbc-btn-primary",
              disabled: isScanningCorridor,
              onClick: onScanCorridorRoutes,
              children: isScanningCorridor ? "Checking BlaBlaCar routes..." : `Check Next 8 On-Route (${corridorCandidates.length} left)`
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-sm",
              onClick: () => setShowNearbyPreview((prev) => !prev),
              children: showNearbyPreview ? "Hide Preview" : `Preview Candidates (0 req)`
            }
          )
        ] }),
        showNearbyPreview && previewTrips.length > 0 && /* @__PURE__ */ u3("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "6px" }, children: previewTrips.map((trip) => /* @__PURE__ */ u3(
          TripCard,
          {
            trip,
            isSelected: trip.id === selectedTripId,
            route: routesById.get(trip.id),
            isLoadingRoute: loadingRouteIds.has(trip.id),
            isPreview: true,
            onSelectTrip,
            onFetchRoute,
            onOpenExternalUrl
          },
          `preview-${trip.id}`
        )) })
      ] })
    ] });
  }

  // src/ui/components/App.tsx
  function App({
    client,
    state,
    isOpen,
    inIncognito = false,
    backLabel = "Back to BlaBlaCar",
    onToggleOpen,
    onOpenExternalUrl,
    onShowNativeWebView,
    onHaptic,
    onRegisterBackHandler,
    onSyncTrips,
    onSearchPlaces,
    onResolvePlace,
    onOpenIncognito
  }) {
    const [filters, setFilters] = d2(DEFAULT_FILTER_STATE);
    const [customOrigin, setCustomOrigin] = d2(null);
    const [customDest, setCustomDest] = d2(null);
    const [pinMode, setPinMode] = d2("none");
    const [selectedTripId, setSelectedTripId] = d2(null);
    const [scrollToSelectedToken, setScrollToSelectedToken] = d2(0);
    const [routesById, setRoutesById] = d2(() => /* @__PURE__ */ new Map());
    const [failedRouteIds, setFailedRouteIds] = d2(() => /* @__PURE__ */ new Set());
    const [loadingRouteIds, setLoadingRouteIds] = d2(() => /* @__PURE__ */ new Set());
    const [isLoadingAll, setIsLoadingAll] = d2(false);
    const [isLoadingFacet, setIsLoadingFacet] = d2(false);
    const [isBatchFetching, setIsBatchFetching] = d2(false);
    const [isScanningCorridor, setIsScanningCorridor] = d2(false);
    const [mobileTab, setMobileTab] = d2("list");
    const [health, setHealth] = d2(() => client.getHealth());
    const [statusMessage, setStatusMessage] = d2(null);
    const [facetCache, setFacetCache] = d2(() => /* @__PURE__ */ new Map());
    const routesByIdRef = A2(routesById);
    routesByIdRef.current = routesById;
    const autoLoadedContextsRef = A2(/* @__PURE__ */ new Set());
    const inFlightFacetKeysRef = A2(/* @__PURE__ */ new Set());
    h2(() => client.onHealthChange(setHealth), [client]);
    h2(() => {
      if (!onRegisterBackHandler) return;
      const handler = () => {
        if (pinMode !== "none") {
          setPinMode("none");
          return true;
        }
        if (mobileTab !== "list") {
          setMobileTab("list");
          return true;
        }
        if (selectedTripId) {
          setSelectedTripId(null);
          return true;
        }
        return false;
      };
      onRegisterBackHandler(handler);
      return () => onRegisterBackHandler(null);
    }, [onRegisterBackHandler, pinMode, mobileTab, selectedTripId]);
    const contextKey = `${state.context?.fromPlaceId ?? state.context?.fromLabel ?? ""}|${state.context?.toPlaceId ?? state.context?.toLabel ?? ""}|${state.context?.departureDate ?? ""}|${state.context?.requestedSeats ?? 1}`;
    h2(() => {
      setCustomOrigin(null);
      setCustomDest(null);
      setSelectedTripId(null);
      setScrollToSelectedToken(0);
      setFailedRouteIds(/* @__PURE__ */ new Set());
      setStatusMessage(null);
      setFacetCache(/* @__PURE__ */ new Map());
      inFlightFacetKeysRef.current.clear();
      setFilters((f4) => ({
        ...f4,
        selectedDepartureAreas: [],
        selectedArrivalAreas: [],
        departureAddressQuery: "",
        arrivalAddressQuery: ""
      }));
    }, [contextKey]);
    const originAnchor = T2(() => {
      if (customOrigin) return customOrigin;
      if (state.context?.searchCoordinates?.departure) {
        return {
          name: state.context.fromLabel,
          coordinates: state.context.searchCoordinates.departure,
          placeId: state.context.fromPlaceId
        };
      }
      return null;
    }, [customOrigin, state.context]);
    const destAnchor = T2(() => {
      if (customDest) return customDest;
      if (state.context?.searchCoordinates?.arrival) {
        return {
          name: state.context.toLabel,
          coordinates: state.context.searchCoordinates.arrival,
          placeId: state.context.toPlaceId
        };
      }
      return null;
    }, [customDest, state.context]);
    const resolveContextWithCoords = q2(async () => {
      if (!state.context) return null;
      let ctx = state.context;
      let resolvedCoords = ctx.searchCoordinates;
      if (!resolvedCoords && ctx.fromPlaceId && ctx.toPlaceId) {
        const [dep, arr] = await Promise.all([
          client.resolvePlaceCoordinates(ctx.fromPlaceId),
          client.resolvePlaceCoordinates(ctx.toPlaceId)
        ]);
        if (dep && arr) {
          resolvedCoords = { departure: dep.coordinates, arrival: arr.coordinates };
          ctx = { ...ctx, searchCoordinates: resolvedCoords };
        }
      }
      if (!ctx.searchCoordinates) return null;
      return { ctx, resolvedCoords };
    }, [client, state.context]);
    const activeFacetKey = T2(
      () => buildServerFacetKey(filters.serverFacets),
      [filters.serverFacets]
    );
    const loadUnfilteredMapRides = q2(async () => {
      if (!state.context) return;
      setIsLoadingAll(true);
      setStatusMessage(null);
      try {
        const prepared = await resolveContextWithCoords();
        if (!prepared) {
          autoLoadedContextsRef.current.delete(contextKey);
          throw new Error("Waiting for BlaBlaCar search coordinates...");
        }
        const res = await client.fetchSearchMap(prepared.ctx);
        onSyncTrips(res.trips, res.totalCount, prepared.resolvedCoords);
      } catch (err) {
        setStatusMessage(err instanceof Error ? err.message : "Failed to load map rides.");
      } finally {
        setIsLoadingAll(false);
      }
    }, [client, state.context, contextKey, resolveContextWithCoords, onSyncTrips]);
    const loadFacetedMapRides = q2(
      async (facetKey, facets, force = false) => {
        const fullKey = `${contextKey}::${facetKey}`;
        if (!force && (facetCache.has(fullKey) || inFlightFacetKeysRef.current.has(fullKey))) {
          return;
        }
        inFlightFacetKeysRef.current.add(fullKey);
        setIsLoadingFacet(true);
        setStatusMessage(null);
        try {
          const prepared = await resolveContextWithCoords();
          if (!prepared) {
            throw new Error("Waiting for BlaBlaCar search coordinates...");
          }
          const res = await client.fetchSearchMap(prepared.ctx, facets);
          setFacetCache((prev) => {
            const next = new Map(prev);
            next.set(fullKey, { trips: res.trips, totalCount: res.totalCount });
            return next;
          });
        } catch (err) {
          setStatusMessage(err instanceof Error ? err.message : "Failed to load filtered rides.");
        } finally {
          inFlightFacetKeysRef.current.delete(fullKey);
          setIsLoadingFacet(false);
        }
      },
      [contextKey, facetCache, resolveContextWithCoords, client]
    );
    h2(() => {
      if (!isOpen || !state.context || activeFacetKey !== "") return;
      const hasCoordsOrIds = Boolean(
        state.context.searchCoordinates || state.context.fromPlaceId && state.context.toPlaceId
      );
      if (!hasCoordsOrIds || isLoadingAll || client.getHealth().circuitBreakerTripped) return;
      const alreadyHasAllSsrOrMap = state.trips.some((t3) => t3.fromSource === "map") || state.totalAvailableCount !== null && state.trips.length >= state.totalAvailableCount;
      if (alreadyHasAllSsrOrMap || autoLoadedContextsRef.current.has(contextKey)) return;
      autoLoadedContextsRef.current.add(contextKey);
      void loadUnfilteredMapRides();
    }, [
      isOpen,
      state.context,
      state.trips,
      state.totalAvailableCount,
      activeFacetKey,
      contextKey,
      isLoadingAll,
      client,
      loadUnfilteredMapRides
    ]);
    h2(() => {
      if (!isOpen || !state.context || activeFacetKey === "") return;
      if (client.getHealth().circuitBreakerTripped) return;
      void loadFacetedMapRides(activeFacetKey, filters.serverFacets);
    }, [
      isOpen,
      state.context,
      activeFacetKey,
      filters.serverFacets,
      client,
      loadFacetedMapRides
    ]);
    const activeFacetEntry = activeFacetKey ? facetCache.get(`${contextKey}::${activeFacetKey}`) : void 0;
    const sourceTrips = T2(() => {
      if (activeFacetKey === "") return state.trips;
      if (activeFacetEntry) return activeFacetEntry.trips;
      return isLoadingFacet ? [] : state.trips;
    }, [activeFacetKey, activeFacetEntry, isLoadingFacet, state.trips]);
    const totalSourceCount = activeFacetKey !== "" && activeFacetEntry ? activeFacetEntry.totalCount : state.totalAvailableCount ?? sourceTrips.length;
    const { departureAreas, arrivalAreas } = T2(
      () => collectAreaOptions(sourceTrips),
      [sourceTrips]
    );
    const scoredTrips = T2(() => {
      if (!originAnchor || !destAnchor) return [];
      return scoreTrips(
        sourceTrips,
        originAnchor.coordinates,
        destAnchor.coordinates,
        routesById,
        filters.useCorridorMatch
      );
    }, [sourceTrips, originAnchor, destAnchor, routesById, filters.useCorridorMatch]);
    const filteredTrips = T2(
      () => filterAndSortTrips(scoredTrips, filters),
      [scoredTrips, filters]
    );
    const { pickupOnlyCount, dropoffOnlyCount } = T2(() => {
      let pick = 0;
      let drop = 0;
      for (const t3 of scoredTrips) {
        if (filters.maxPickupKm === null || t3.effectivePickupKm <= filters.maxPickupKm) pick++;
        if (filters.maxDropoffKm === null || t3.effectiveDropoffKm <= filters.maxDropoffKm) drop++;
      }
      return { pickupOnlyCount: pick, dropoffOnlyCount: drop };
    }, [scoredTrips, filters.maxPickupKm, filters.maxDropoffKm]);
    const checkedRouteIds = T2(() => {
      const merged = new Set(routesById.keys());
      for (const id of failedRouteIds) merged.add(id);
      return merged;
    }, [routesById, failedRouteIds]);
    const corridorCandidates = T2(() => {
      if (!originAnchor || !destAnchor) return [];
      return getCorridorCandidates(
        scoredTrips,
        filters,
        checkedRouteIds,
        originAnchor.coordinates,
        destAnchor.coordinates
      );
    }, [scoredTrips, filters, checkedRouteIds, originAnchor, destAnchor]);
    const selectedTrip = T2(
      () => filteredTrips.find((t3) => t3.id === selectedTripId) ?? null,
      [filteredTrips, selectedTripId]
    );
    const handleRefresh = q2(() => {
      setFailedRouteIds(/* @__PURE__ */ new Set());
      if (activeFacetKey !== "") {
        void loadFacetedMapRides(activeFacetKey, filters.serverFacets, true);
      } else {
        void loadUnfilteredMapRides();
      }
    }, [activeFacetKey, filters.serverFacets, loadFacetedMapRides, loadUnfilteredMapRides]);
    const handleFetchRoute = q2(
      async (trip, selectOnLoad = true) => {
        if (selectOnLoad) setSelectedTripId(trip.id);
        const existing = routesByIdRef.current.get(trip.id);
        if (existing) return { route: existing, error: null };
        setLoadingRouteIds((prev) => new Set(prev).add(trip.id));
        if (selectOnLoad) setStatusMessage(null);
        try {
          const route = await client.getRideRoute(trip.id);
          if (route && route.decodedPath.length > 0) {
            setRoutesById((prev) => {
              const next = new Map(prev);
              next.set(trip.id, route);
              return next;
            });
            return { route, error: null };
          }
          setFailedRouteIds((prev) => new Set(prev).add(trip.id));
          const emptyMsg = "No route polyline returned for this ride.";
          if (selectOnLoad) setStatusMessage(emptyMsg);
          return { route: null, error: emptyMsg };
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Could not load route.";
          if (!client.getHealth().circuitBreakerTripped) {
            setFailedRouteIds((prev) => new Set(prev).add(trip.id));
          }
          if (selectOnLoad) setStatusMessage(msg);
          return { route: null, error: msg };
        } finally {
          setLoadingRouteIds((prev) => {
            const next = new Set(prev);
            next.delete(trip.id);
            return next;
          });
        }
      },
      [client]
    );
    const handleBatchFetchRoutes = q2(async () => {
      const candidates = filteredTrips.filter((t3) => !routesByIdRef.current.has(t3.id)).slice(0, 5);
      if (candidates.length === 0) return;
      setIsBatchFetching(true);
      setStatusMessage(`Fetching BlaBlaCar routes for top ${candidates.length} rides...`);
      let lastError = null;
      try {
        for (const trip of candidates) {
          if (client.getHealth().circuitBreakerTripped) break;
          const { error } = await handleFetchRoute(trip, false);
          if (error) lastError = error;
        }
        setStatusMessage(lastError);
      } finally {
        setIsBatchFetching(false);
      }
    }, [filteredTrips, client, handleFetchRoute]);
    const handleScanCorridorRoutes = q2(async () => {
      const batch = corridorCandidates.slice(0, 8);
      if (batch.length === 0) return;
      setIsScanningCorridor(true);
      setStatusMessage(`Checking BlaBlaCar routes for ${batch.length} nearby / corridor rides...`);
      let fetchedCount = 0;
      let promotedCount = 0;
      let lastError = null;
      try {
        for (const trip of batch) {
          if (client.getHealth().circuitBreakerTripped) break;
          const { route, error } = await handleFetchRoute(trip, false);
          if (error) {
            lastError = error;
            continue;
          }
          if (route && originAnchor && destAnchor) {
            fetchedCount += 1;
            const match = evaluateCorridorMatch(
              originAnchor.coordinates,
              destAnchor.coordinates,
              route.decodedPath
            );
            const effPick = filters.useCorridorMatch ? Math.min(trip.pickupDistanceKm, match.forward ? match.pickupKm : trip.pickupDistanceKm) : trip.pickupDistanceKm;
            const effDrop = filters.useCorridorMatch ? Math.min(trip.dropoffDistanceKm, match.forward ? match.dropoffKm : trip.dropoffDistanceKm) : trip.dropoffDistanceKm;
            const passesPick = filters.maxPickupKm === null || effPick <= filters.maxPickupKm;
            const passesDrop = filters.maxDropoffKm === null || effDrop <= filters.maxDropoffKm;
            if (passesPick && passesDrop) {
              promotedCount += 1;
            }
          }
        }
        if (lastError && fetchedCount === 0) {
          setStatusMessage(`Route check failed: ${lastError}`);
        } else if (promotedCount > 0) {
          setStatusMessage(
            `Checked ${fetchedCount} route${fetchedCount === 1 ? "" : "s"}: added ${promotedCount} matching pass-through ride${promotedCount === 1 ? "" : "s"}!`
          );
        } else {
          const remaining = Math.max(0, corridorCandidates.length - batch.length);
          setStatusMessage(
            `Checked ${fetchedCount} route${fetchedCount === 1 ? "" : "s"}: none passed within ${formatRadiusLimit(filters.maxPickupKm)} pickup and ${formatRadiusLimit(filters.maxDropoffKm)} dropoff (${remaining} left${lastError ? ` \xB7 error: ${lastError}` : ""}).`
          );
        }
      } finally {
        setIsScanningCorridor(false);
      }
    }, [corridorCandidates, client, handleFetchRoute, originAnchor, destAnchor, filters]);
    const handleMapPickAnchor = q2(
      (target, coords) => {
        const label = `Pinned (${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)})`;
        if (target === "origin") {
          setCustomOrigin({ name: label, coordinates: coords });
        } else {
          setCustomDest({ name: label, coordinates: coords });
        }
        setPinMode("none");
      },
      []
    );
    const handleSelectSuggestion = q2(
      async (target, suggestion) => {
        const resolved = await onResolvePlace(suggestion);
        if (!resolved) {
          throw new Error("Could not resolve coordinates for that place.");
        }
        const anchor = {
          name: suggestion.mainText || resolved.name,
          coordinates: resolved.coordinates,
          placeId: suggestion.id.startsWith("nom:") ? void 0 : suggestion.id
        };
        if (target === "origin") setCustomOrigin(anchor);
        else setCustomDest(anchor);
      },
      [onResolvePlace]
    );
    const handleOpenIncognito = q2(async () => {
      if (!onOpenIncognito) return;
      const res = await onOpenIncognito();
      if (!res.ok) {
        setStatusMessage(res.error ?? "Could not open Incognito window.");
      } else if (res.extensionEnabledInIncognito === false) {
        setStatusMessage(
          "Opened in Incognito. Enable 'Allow in Incognito' in chrome://extensions \u2192 BetterBlaCar so the filter panel loads inside it."
        );
      }
    }, [onOpenIncognito]);
    if (!state.isSearchPage) {
      return null;
    }
    if (!isOpen) {
      return /* @__PURE__ */ u3("button", { type: "button", class: "bbc-fab", onClick: () => onToggleOpen(true), children: /* @__PURE__ */ u3("span", { children: "BetterBlaCar Filter & Map" }) });
    }
    const canFetchMoreRoutes = filteredTrips.some((t3) => !routesById.has(t3.id));
    const hasAddressFilter = Boolean(
      filters.departureAddressQuery.trim() || filters.arrivalAddressQuery.trim()
    );
    const pickupLimitText = formatRadiusLimit(filters.maxPickupKm);
    const dropoffLimitText = formatRadiusLimit(filters.maxDropoffKm);
    return /* @__PURE__ */ u3("div", { class: "bbc-overlay", children: [
      /* @__PURE__ */ u3("header", { class: "bbc-header", children: [
        /* @__PURE__ */ u3("div", { class: "bbc-brand", children: [
          /* @__PURE__ */ u3("div", { class: "bbc-logo-dot", children: "BB" }),
          /* @__PURE__ */ u3("div", { style: { minWidth: 0 }, children: [
            /* @__PURE__ */ u3("div", { class: "bbc-route-title", children: [
              originAnchor?.name ?? state.context?.fromLabel ?? "Origin",
              " \u2192",
              " ",
              destAnchor?.name ?? state.context?.toLabel ?? "Destination"
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-route-sub", children: [
              state.context?.departureDate || "Upcoming",
              " \xB7",
              " ",
              isLoadingAll || isLoadingFacet ? "Loading rides..." : `${filteredTrips.length} matched \xB7 ${totalSourceCount} total`
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u3("div", { class: "bbc-header-actions", children: [
          /* @__PURE__ */ u3(
            DiagnosticsBar,
            {
              health,
              loadedCount: sourceTrips.length,
              totalAvailableCount: totalSourceCount,
              matchedCount: filteredTrips.length,
              routesCachedCount: routesById.size,
              inIncognito,
              onResetCircuitBreaker: () => client.resetCircuitBreaker(),
              onOpenIncognito: onOpenIncognito ? () => void handleOpenIncognito() : void 0
            }
          ),
          onOpenIncognito && !inIncognito && /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-sm",
              title: "Open this search in a Guest Incognito window (0% link to your signed-in account)",
              onClick: () => void handleOpenIncognito(),
              children: "\u{1F576} Incognito"
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-sm",
              title: "Reload all rides from BlaBlaCar",
              disabled: isLoadingAll || isLoadingFacet || !state.context?.searchCoordinates && !(state.context?.fromPlaceId && state.context?.toPlaceId),
              onClick: handleRefresh,
              children: isLoadingAll || isLoadingFacet ? "..." : "\u21BB"
            }
          ),
          /* @__PURE__ */ u3("button", { type: "button", class: "bbc-btn bbc-btn-sm", onClick: () => onToggleOpen(false), children: backLabel })
        ] })
      ] }),
      health.circuitBreakerTripped && /* @__PURE__ */ u3("div", { class: "bbc-alert-bar", children: [
        /* @__PURE__ */ u3("span", { children: health.lastError ?? "Requests paused automatically." }),
        /* @__PURE__ */ u3("div", { style: { display: "flex", gap: "6px", flexShrink: 0 }, children: [
          onShowNativeWebView && /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-xs",
              onClick: onShowNativeWebView,
              children: "Open Page"
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "bbc-btn bbc-btn-xs",
              onClick: () => client.resetCircuitBreaker(),
              children: "Resume"
            }
          )
        ] })
      ] }),
      statusMessage && !health.circuitBreakerTripped && /* @__PURE__ */ u3("div", { class: "bbc-status-bar", children: statusMessage }),
      /* @__PURE__ */ u3("div", { class: "bbc-mobile-tabs", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-tab-btn ${mobileTab === "list" ? "active" : ""}`,
            onClick: () => setMobileTab("list"),
            children: [
              "Rides (",
              filteredTrips.length,
              ")"
            ]
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-tab-btn ${mobileTab === "map" ? "active" : ""}`,
            onClick: () => setMobileTab("map"),
            children: "Map"
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `bbc-tab-btn ${mobileTab === "filters" ? "active" : ""}`,
            onClick: () => setMobileTab("filters"),
            children: "Filters"
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "bbc-mobile-summary", children: [
        "Pickup ",
        pickupLimitText,
        " \xB7 Dropoff ",
        dropoffLimitText
      ] }),
      /* @__PURE__ */ u3("main", { class: "bbc-main", children: [
        /* @__PURE__ */ u3(
          "aside",
          {
            class: `bbc-pane bbc-filters-pane ${mobileTab !== "filters" ? "bbc-hidden-mobile" : ""}`,
            children: /* @__PURE__ */ u3(
              FilterSidebar,
              {
                filters,
                originAnchor,
                destAnchor,
                hasCustomAnchors: Boolean(customOrigin || customDest),
                pinMode,
                isBatchFetchingRoutes: isBatchFetching,
                canFetchMoreRoutes,
                corridorCandidatesCount: corridorCandidates.length,
                isScanningCorridor,
                isLoadingFacet,
                departureAreas,
                arrivalAreas,
                routesCachedCount: routesById.size,
                onChangeFilters: setFilters,
                onTogglePinMode: (mode) => {
                  setPinMode((prev) => {
                    const next = prev === mode ? "none" : mode;
                    if (next !== "none") {
                      setMobileTab("map");
                    }
                    return next;
                  });
                },
                onSearchSuggestions: onSearchPlaces,
                onSelectSuggestion: handleSelectSuggestion,
                onBatchFetchRoutes: () => void handleBatchFetchRoutes(),
                onScanCorridorRoutes: () => void handleScanCorridorRoutes(),
                onResetAnchors: () => {
                  setCustomOrigin(null);
                  setCustomDest(null);
                  setPinMode("none");
                }
              }
            )
          }
        ),
        /* @__PURE__ */ u3(
          "section",
          {
            class: `bbc-pane bbc-list-pane ${mobileTab !== "list" ? "bbc-hidden-mobile" : ""}`,
            children: !originAnchor || !destAnchor ? /* @__PURE__ */ u3("div", { class: "bbc-empty", children: "Waiting for BlaBlaCar search coordinates... Perform or reload a search on BlaBlaCar to initialize your pickup and dropoff pins." }) : /* @__PURE__ */ u3(
              TripList,
              {
                trips: filteredTrips,
                selectedTripId,
                scrollToSelectedToken,
                isListVisible: mobileTab === "list",
                routesById,
                loadingRouteIds,
                corridorCandidates,
                pickupOnlyCount,
                dropoffOnlyCount,
                isScanningCorridor,
                isLoadingInitial: isLoadingAll && state.trips.length === 0,
                isLoadingFacet,
                canFetchMoreRoutes,
                isBatchFetchingRoutes: isBatchFetching,
                hasAddressFilter,
                onSelectTrip: (trip) => {
                  onHaptic?.("tap");
                  setSelectedTripId(trip.id);
                },
                onFetchRoute: (trip) => {
                  onHaptic?.("tap");
                  void handleFetchRoute(trip);
                },
                onOpenExternalUrl,
                onScanCorridorRoutes: () => void handleScanCorridorRoutes(),
                onBatchFetchRoutes: () => void handleBatchFetchRoutes(),
                onWidenRadius: () => setFilters((f4) => ({ ...f4, maxPickupKm: 12, maxDropoffKm: 12 })),
                onShowAnyRadius: () => setFilters((f4) => ({ ...f4, maxPickupKm: null, maxDropoffKm: null }))
              }
            )
          }
        ),
        /* @__PURE__ */ u3("section", { class: `bbc-map-pane ${mobileTab !== "map" ? "bbc-hidden-mobile" : ""}`, children: [
          /* @__PURE__ */ u3(
            RouteMap,
            {
              originAnchor,
              destAnchor,
              maxPickupKm: filters.maxPickupKm,
              maxDropoffKm: filters.maxDropoffKm,
              trips: filteredTrips,
              selectedTripId,
              routesById,
              pinMode,
              onSelectTrip: (trip) => {
                setSelectedTripId(trip.id);
                setScrollToSelectedToken((n2) => n2 + 1);
                if (!failedRouteIds.has(trip.id)) {
                  void handleFetchRoute(trip);
                }
              },
              onMapPickAnchor: handleMapPickAnchor
            }
          ),
          selectedTrip && mobileTab === "map" && /* @__PURE__ */ u3("div", { class: "bbc-mobile-map-card", children: [
            /* @__PURE__ */ u3("div", { class: "bbc-mobile-map-head", children: [
              /* @__PURE__ */ u3("div", { class: "bbc-mobile-map-times", children: [
                /* @__PURE__ */ u3("span", { children: [
                  selectedTrip.departure.time,
                  " \u2192 ",
                  selectedTrip.arrival.time
                ] }),
                selectedTrip.durationLabel && /* @__PURE__ */ u3("span", { class: "bbc-mobile-map-dur", children: [
                  "(",
                  selectedTrip.durationLabel,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { style: { display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }, children: [
                /* @__PURE__ */ u3("span", { style: { fontWeight: 800, fontSize: "14px", color: "#0f172a" }, children: selectedTrip.priceFormatted }),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "bbc-icon-close",
                    "aria-label": "Close ride details",
                    onClick: () => setSelectedTripId(null),
                    children: "\u2715"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-endpoints", style: { gap: "3px" }, children: [
              /* @__PURE__ */ u3("div", { class: "bbc-ep-row", children: [
                /* @__PURE__ */ u3("span", { class: "bbc-ep-name", children: [
                  "\u25CF ",
                  selectedTrip.departure.location,
                  selectedTrip.departure.secondaryLocation ? `, ${selectedTrip.departure.secondaryLocation}` : ""
                ] }),
                /* @__PURE__ */ u3("span", { class: "bbc-dist-badge bbc-dist-origin", children: formatDistanceKm(selectedTrip.effectivePickupKm) })
              ] }),
              selectedTrip.pickupAddress && selectedTrip.pickupAddress.toLowerCase() !== selectedTrip.departure.location.toLowerCase() && /* @__PURE__ */ u3("div", { class: "bbc-loaded-address", title: selectedTrip.pickupAddress, children: [
                "\u{1F4CD} ",
                selectedTrip.pickupAddress
              ] }),
              /* @__PURE__ */ u3("div", { class: "bbc-ep-row", children: [
                /* @__PURE__ */ u3("span", { class: "bbc-ep-name", children: [
                  "\u25A0 ",
                  selectedTrip.arrival.location,
                  selectedTrip.arrival.secondaryLocation ? `, ${selectedTrip.arrival.secondaryLocation}` : ""
                ] }),
                /* @__PURE__ */ u3("span", { class: "bbc-dist-badge bbc-dist-dest", children: formatDistanceKm(selectedTrip.effectiveDropoffKm) })
              ] }),
              selectedTrip.dropoffAddress && selectedTrip.dropoffAddress.toLowerCase() !== selectedTrip.arrival.location.toLowerCase() && /* @__PURE__ */ u3("div", { class: "bbc-loaded-address", title: selectedTrip.dropoffAddress, children: [
                "\u{1F3C1} ",
                selectedTrip.dropoffAddress
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "bbc-mobile-map-foot", children: [
              /* @__PURE__ */ u3("div", { class: "bbc-mobile-map-driver", children: [
                /* @__PURE__ */ u3("span", { children: [
                  selectedTrip.driver.name,
                  selectedTrip.driver.rating !== null ? ` \xB7 \u2605 ${selectedTrip.driver.rating.toFixed(1)}` : "",
                  selectedTrip.hasVerifiedDriver ? " \u2713" : ""
                ] }),
                loadingRouteIds.has(selectedTrip.id) ? /* @__PURE__ */ u3("span", { class: "bbc-mobile-map-route-tag", children: "Loading route\u2026" }) : routesById.has(selectedTrip.id) ? /* @__PURE__ */ u3("span", { class: "bbc-mobile-map-route-tag is-ready", children: "\u2713 Route" }) : null
              ] }),
              /* @__PURE__ */ u3("div", { style: { display: "flex", gap: "6px", flexShrink: 0 }, children: [
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "bbc-btn bbc-btn-xs",
                    onClick: () => {
                      setScrollToSelectedToken((n2) => n2 + 1);
                      setMobileTab("list");
                    },
                    children: "Details"
                  }
                ),
                /* @__PURE__ */ u3(
                  "a",
                  {
                    class: "bbc-btn bbc-btn-xs bbc-btn-primary",
                    href: selectedTrip.tripUrl,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    onClick: onOpenExternalUrl ? (e3) => {
                      e3.preventDefault();
                      onHaptic?.("tap");
                      onOpenExternalUrl(selectedTrip.tripUrl);
                    } : void 0,
                    children: "Book \u2197"
                  }
                )
              ] })
            ] })
          ] })
        ] })
      ] })
    ] });
  }

  // src/platforms/shared/overlay-controller.ts
  function mountBetterBlaCarOverlay(options) {
    const ROOT_ID = "betterblacar-shadow-host";
    const existingHost = document.getElementById(ROOT_ID);
    if (existingHost) {
      existingHost.remove();
    }
    const host = document.createElement("div");
    host.id = ROOT_ID;
    (document.documentElement || document.body).appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const leafletStyle = document.createElement("style");
    leafletStyle.textContent = leaflet_default;
    shadow.appendChild(leafletStyle);
    const appStyle = document.createElement("style");
    appStyle.textContent = styles_default;
    shadow.appendChild(appStyle);
    const mountNode = document.createElement("div");
    shadow.appendChild(mountNode);
    const cache = new ClientCache();
    const webOrigin = options.webOrigin ?? window.location.origin;
    const edgeBaseUrl = options.edgeBaseUrl ?? `https://${window.location.hostname.replace(/^www\./, "edge.")}`;
    const client = new BlaBlaCarClient({
      transport: options.transport,
      cache,
      minDelayMs: 1200,
      edgeBaseUrl,
      webOrigin
    });
    let cachedCoords;
    let state = {
      isSearchPage: isBlaBlaCarSearchUrl(window.location.href),
      context: parseSearchContextFromUrl(window.location.href),
      trips: [],
      totalAvailableCount: null
    };
    let isOpen = false;
    let lastSearchRouteKey = getSearchRouteKey(state.context);
    function getSearchRouteKey(ctx) {
      if (!ctx) return "";
      return `${ctx.fromPlaceId ?? ctx.fromLabel}|${ctx.toPlaceId ?? ctx.toLabel}|${ctx.departureDate}|${ctx.requestedSeats}`;
    }
    function detectAuthModeFromDom() {
      if (client.getHealth().authMode !== "unknown") return;
      if (options.inIncognito) {
        client.setAuthMode("guest");
        return;
      }
      const loginLink = document.querySelector('a[href*="/login"], a[href*="/register"]');
      if (loginLink) {
        client.setAuthMode("guest");
      }
    }
    function syncTrips(incoming, totalCount, resolvedCoords) {
      if (resolvedCoords) {
        cachedCoords = resolvedCoords;
      }
      state = {
        ...state,
        context: state.context && resolvedCoords && !state.context.searchCoordinates ? { ...state.context, searchCoordinates: resolvedCoords } : state.context,
        trips: mergeTrips(state.trips, incoming),
        totalAvailableCount: totalCount ?? state.totalAvailableCount
      };
      renderApp();
    }
    function handleUrlChanged(href) {
      const isSearch = isBlaBlaCarSearchUrl(href);
      const nextCtx = parseSearchContextFromUrl(href, cachedCoords);
      const nextKey = getSearchRouteKey(nextCtx);
      if (nextKey !== lastSearchRouteKey) {
        lastSearchRouteKey = nextKey;
        cachedCoords = void 0;
        state = {
          isSearchPage: isSearch,
          context: parseSearchContextFromUrl(href),
          trips: [],
          totalAvailableCount: null
        };
      } else {
        state = {
          ...state,
          isSearchPage: isSearch,
          context: nextCtx
        };
      }
      detectAuthModeFromDom();
      renderApp();
      if (isSearch && nextCtx && !nextCtx.searchCoordinates && nextCtx.fromPlaceId && nextCtx.toPlaceId) {
        const targetKey = nextKey;
        void Promise.all([
          client.resolvePlaceCoordinates(nextCtx.fromPlaceId),
          client.resolvePlaceCoordinates(nextCtx.toPlaceId)
        ]).then(([dep, arr]) => {
          if (!dep || !arr || lastSearchRouteKey !== targetKey) return;
          cachedCoords = { departure: dep.coordinates, arrival: arr.coordinates };
          if (state.context && !state.context.searchCoordinates) {
            state = {
              ...state,
              context: { ...state.context, searchCoordinates: cachedCoords }
            };
            renderApp();
          }
        }).catch(() => {
        });
      }
    }
    async function searchPlacesWithFallback(query) {
      const countryCode = window.location.hostname.endsWith(".in") ? "in" : void 0;
      const viewbox = computeCorridorViewbox(state.context?.searchCoordinates);
      try {
        const nom = await options.geocodeNominatim(query, countryCode, viewbox);
        if (nom.length > 0) return nom;
      } catch {
      }
      try {
        return await client.suggestLocations(query);
      } catch {
        return [];
      }
    }
    async function resolveSuggestionWithFallback(suggestion) {
      if (suggestion.coordinates) {
        return {
          name: suggestion.mainText || suggestion.address,
          coordinates: suggestion.coordinates
        };
      }
      try {
        const resolved = await client.resolvePlaceCoordinates(suggestion.id);
        if (resolved) return resolved;
      } catch {
      }
      const countryCode = window.location.hostname.endsWith(".in") ? "in" : void 0;
      const fallback = await options.geocodeNominatim(
        suggestion.address || suggestion.mainText,
        countryCode,
        computeCorridorViewbox(state.context?.searchCoordinates)
      ).catch(() => []);
      const first = fallback[0];
      if (!first?.coordinates) return null;
      return {
        name: suggestion.mainText || first.mainText,
        coordinates: first.coordinates
      };
    }
    function renderApp() {
      R(
        k(App, {
          client,
          state,
          isOpen,
          inIncognito: options.inIncognito,
          onToggleOpen: (open) => {
            isOpen = open;
            renderApp();
          },
          onSyncTrips: syncTrips,
          onSearchPlaces: searchPlacesWithFallback,
          onResolvePlace: resolveSuggestionWithFallback,
          onOpenIncognito: options.onOpenIncognito
        }),
        mountNode
      );
    }
    detectAuthModeFromDom();
    renderApp();
    return {
      handleUrlChanged,
      handleCapturedHeaders: (headers) => client.updateCapturedHeaders(headers),
      handleAuthMode: (authMode) => client.setAuthMode(authMode),
      handleSsrCache: (rawCache) => {
        const parsed = parseSsrCache(rawCache, webOrigin);
        if (!parsed) return;
        if (parsed.searchCoordinates) {
          cachedCoords = parsed.searchCoordinates;
        }
        state = {
          ...state,
          context: state.context ? {
            ...state.context,
            searchCoordinates: state.context.searchCoordinates ?? parsed.searchCoordinates,
            searchUuid: state.context.searchUuid ?? parsed.searchUuid,
            searchFlowUuid: state.context.searchFlowUuid ?? parsed.searchFlowUuid
          } : null,
          trips: mergeTrips(state.trips, parsed.trips),
          totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount
        };
        detectAuthModeFromDom();
        renderApp();
      },
      handlePassiveApiResponse: (endpoint, url, payload) => {
        if (endpoint === "search_v9") {
          const parsed = parseSearchV9Response(
            payload,
            "search_v9",
            state.context ?? void 0,
            webOrigin
          );
          if (parsed.searchCoordinates) {
            cachedCoords = parsed.searchCoordinates;
          }
          state = {
            ...state,
            context: state.context ? {
              ...state.context,
              searchCoordinates: parsed.searchCoordinates ?? state.context.searchCoordinates,
              searchUuid: parsed.searchUuid ?? state.context.searchUuid,
              searchFlowUuid: parsed.searchFlowUuid ?? state.context.searchFlowUuid
            } : null,
            trips: mergeTrips(state.trips, parsed.trips),
            totalAvailableCount: parsed.totalCount ?? state.totalAvailableCount
          };
          renderApp();
        } else if (endpoint === "search_map") {
          const hasFacetQuery = /[?&]f(?:%5B|\[)/i.test(url);
          if (!hasFacetQuery) {
            const parsed = parseSearchMapResponse(payload, state.context ?? void 0, webOrigin);
            syncTrips(parsed.trips, parsed.totalCount || void 0);
          }
        } else if (endpoint === "ride_route") {
          try {
            const rideId = new URL(url).searchParams.get("rideId");
            if (rideId) {
              const route = parseRideRouteResponse(rideId, payload);
              if (route) void cache.putRoute(route);
            }
          } catch {
          }
        }
      },
      toggleOverlay: () => {
        if (state.isSearchPage) {
          isOpen = !isOpen;
          renderApp();
          return { ok: true, isOpen };
        }
        return { ok: false, reason: "Not on a BlaBlaCar search page" };
      },
      getStatusSnapshot: () => ({
        isSearchPage: state.isSearchPage,
        isOpen,
        tripsCount: state.trips.length,
        totalAvailableCount: state.totalAvailableCount,
        authMode: client.getHealth().authMode,
        fromLabel: state.context?.fromLabel,
        toLabel: state.context?.toLabel
      })
    };
  }

  // src/platforms/shared/page-runtime.ts
  function readCookie(name) {
    try {
      const m3 = new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(document.cookie);
      return m3?.[1] ? decodeURIComponent(m3[1]) : void 0;
    } catch {
      return void 0;
    }
  }
  function isAllowedEdgeUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === "https:" && /^edge\.blablacar\.[a-z.]+$/i.test(parsed.hostname);
    } catch {
      return false;
    }
  }
  function getAuthSecureUserUrl() {
    const authHost = window.location.hostname.replace(/^www\./, "auth.");
    return `https://${authHost}/secure-user`;
  }
  function createPageRuntime(callbacks) {
    const w3 = window;
    const nativeFetch = window.fetch.bind(window);
    let savedSsrCache = null;
    let lastAuthHeader = null;
    let lastCapturedHeaders = {};
    let lastAuthMode = null;
    let installed = false;
    const notifyHeaders = (next) => {
      if (Object.keys(next).length === 0) return;
      lastCapturedHeaders = { ...lastCapturedHeaders, ...next };
      callbacks.onCapturedHeaders?.(lastCapturedHeaders);
    };
    const notifyAuthMode = (mode) => {
      lastAuthMode = mode;
      callbacks.onAuthSignal?.(mode);
    };
    function captureRequestMeta(input, init) {
      const merged = new Headers(input instanceof Request ? input.headers : void 0);
      if (init?.headers) {
        new Headers(init.headers).forEach((v3, k3) => merged.set(k3, v3));
      }
      const auth = merged.get("authorization");
      if (auth && /^Bearer\s+/i.test(auth)) {
        lastAuthHeader = auth;
      }
      const captured = {};
      const client = merged.get("x-client");
      const locale = merged.get("x-locale");
      const currency = merged.get("x-currency");
      const visitor = merged.get("x-visitor-id") ?? readCookie("vstr_id");
      if (client) captured["x-client"] = client;
      if (locale) captured["x-locale"] = locale;
      if (currency) captured["x-currency"] = currency;
      if (visitor) captured["x-visitor-id"] = visitor;
      notifyHeaders(captured);
    }
    function readSsrCache() {
      if (savedSsrCache) return savedSsrCache;
      const rawCache = w3["__INFRASTRUCTURE__cache"];
      if (rawCache && typeof rawCache === "object" && Object.keys(rawCache).length > 0) {
        try {
          savedSsrCache = JSON.parse(JSON.stringify(rawCache));
          return savedSsrCache;
        } catch {
        }
      }
      const scripts = document.scripts;
      for (let i4 = 0; i4 < scripts.length; i4++) {
        const txt = scripts[i4]?.textContent;
        if (txt && txt.includes('window["__INFRASTRUCTURE__cache"]=')) {
          const parsed = extractSsrCacheFromScriptText(txt);
          if (parsed) {
            savedSsrCache = parsed;
            return savedSsrCache;
          }
        }
      }
      return null;
    }
    async function refreshTokenViaSecureUser() {
      const headers = {
        "x-client": lastCapturedHeaders["x-client"] ?? "SPA|1.0.0",
        "x-locale": lastCapturedHeaders["x-locale"] ?? "en_IN",
        "x-currency": lastCapturedHeaders["x-currency"] ?? "INR"
      };
      const visitor = lastCapturedHeaders["x-visitor-id"] ?? readCookie("vstr_id");
      if (visitor) headers["x-visitor-id"] = visitor;
      const res = await nativeFetch(getAuthSecureUserUrl(), {
        method: "GET",
        credentials: "include",
        headers
      });
      const bodyText = await res.text();
      const contentType = res.headers.get("content-type") ?? void 0;
      if (res.ok) {
        try {
          const data = JSON.parse(bodyText);
          const token = data.authentificationToken?.accessToken ?? data.applicationToken?.accessToken;
          if (token) {
            lastAuthHeader = `Bearer ${token}`;
            notifyAuthMode(data.authentificationToken?.accessToken ? "authenticated" : "guest");
          }
        } catch {
        }
      }
      return { ok: res.ok, status: res.status, bodyText, contentType };
    }
    async function executeEdgeFetch(url, headers) {
      if (!isAllowedEdgeUrl(url)) {
        return {
          status: 400,
          ok: false,
          bodyText: "",
          error: "Disallowed request target"
        };
      }
      try {
        if (!lastAuthHeader) {
          try {
            const authRes = await refreshTokenViaSecureUser();
            if (authRes.status === 403 || authRes.status === 429) {
              return authRes;
            }
          } catch {
          }
        }
        const buildReqHeaders = () => {
          const h3 = { ...headers };
          if (!h3["x-visitor-id"]) {
            const v3 = lastCapturedHeaders["x-visitor-id"] ?? readCookie("vstr_id");
            if (v3) h3["x-visitor-id"] = v3;
          }
          if (lastAuthHeader && !h3["Authorization"] && !h3["authorization"]) {
            h3["Authorization"] = lastAuthHeader;
          }
          return h3;
        };
        let res = await nativeFetch(url, {
          method: "GET",
          credentials: "include",
          headers: buildReqHeaders()
        });
        if (res.status === 401) {
          const authRes = await refreshTokenViaSecureUser();
          if (authRes.ok && lastAuthHeader) {
            res = await nativeFetch(url, {
              method: "GET",
              credentials: "include",
              headers: buildReqHeaders()
            });
          } else if (authRes.status === 403 || authRes.status === 429) {
            return authRes;
          }
        }
        const bodyText = await res.text();
        return {
          status: res.status,
          ok: res.ok,
          bodyText,
          contentType: res.headers.get("content-type") ?? void 0
        };
      } catch (err) {
        return {
          status: 0,
          ok: false,
          bodyText: "",
          error: err instanceof Error ? err.message : "Network error"
        };
      }
    }
    function installHooksOnce() {
      if (installed) return;
      installed = true;
      window.fetch = async function patchedFetch(input, init) {
        const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        if (urlStr.includes("edge.blablacar.") || urlStr.includes("auth.blablacar.")) {
          captureRequestMeta(input, init);
        }
        const response = await nativeFetch(input, init);
        try {
          if (response.ok) {
            if (urlStr.includes("edge.blablacar.") && urlStr.includes("/trip/search/v9")) {
              const clone = response.clone();
              void clone.json().then((payload) => {
                callbacks.onPassiveApiResponse?.("search_v9", urlStr, payload);
              });
            } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/trip/search/map")) {
              const clone = response.clone();
              void clone.json().then((payload) => {
                callbacks.onPassiveApiResponse?.("search_map", urlStr, payload);
              });
            } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/ride-route")) {
              const clone = response.clone();
              void clone.json().then((payload) => {
                callbacks.onPassiveApiResponse?.("ride_route", urlStr, payload);
              });
            } else if (urlStr.includes("edge.blablacar.") && urlStr.includes("/ride/v3")) {
              const clone = response.clone();
              void clone.json().then((payload) => {
                callbacks.onPassiveApiResponse?.("ride_details", urlStr, payload);
              });
            } else if (urlStr.includes("auth.blablacar.") && urlStr.includes("/secure-user")) {
              const clone = response.clone();
              void clone.json().then(
                (payload) => {
                  const token = payload?.authentificationToken?.accessToken ?? payload?.applicationToken?.accessToken;
                  if (token) {
                    lastAuthHeader = `Bearer ${token}`;
                  }
                  notifyAuthMode(
                    payload?.authentificationToken?.accessToken ? "authenticated" : "guest"
                  );
                }
              );
            }
          }
        } catch {
        }
        return response;
      };
      const origPushState = history.pushState.bind(history);
      history.pushState = function(...args) {
        const res = origPushState(...args);
        callbacks.onUrlChanged?.(window.location.href);
        return res;
      };
      const origReplaceState = history.replaceState.bind(history);
      history.replaceState = function(...args) {
        const res = origReplaceState(...args);
        callbacks.onUrlChanged?.(window.location.href);
        return res;
      };
      window.addEventListener("popstate", () => {
        callbacks.onUrlChanged?.(window.location.href);
      });
    }
    function emitInitHints() {
      const visitor = readCookie("vstr_id");
      if (visitor && !lastCapturedHeaders["x-visitor-id"]) {
        notifyHeaders({ "x-visitor-id": visitor });
      } else if (Object.keys(lastCapturedHeaders).length > 0) {
        callbacks.onCapturedHeaders?.(lastCapturedHeaders);
      }
      if (lastAuthMode) {
        callbacks.onAuthSignal?.(lastAuthMode);
      }
      const cache = readSsrCache();
      if (cache) {
        callbacks.onSsrCache?.(cache);
      }
    }
    installHooksOnce();
    return {
      nativeFetch,
      readSsrCache,
      emitInitHints,
      executeEdgeFetch
    };
  }

  // src/platforms/userscript/index.ts
  (() => {
    const w3 = window;
    if (w3.__BETTERBLACAR_USERSCRIPT_LOADED__) return;
    w3.__BETTERBLACAR_USERSCRIPT_LOADED__ = true;
    let controller = null;
    let pendingHref = null;
    let pendingHeaders = null;
    let pendingAuthMode = null;
    let pendingSsrCache = null;
    const pendingPassiveResponses = [];
    const runtime = createPageRuntime({
      onUrlChanged: (href) => {
        if (controller) controller.handleUrlChanged(href);
        else pendingHref = href;
      },
      onCapturedHeaders: (headers) => {
        if (controller) controller.handleCapturedHeaders(headers);
        else pendingHeaders = headers;
      },
      onAuthSignal: (mode) => {
        if (controller) controller.handleAuthMode(mode);
        else pendingAuthMode = mode;
      },
      onSsrCache: (cache) => {
        if (controller) controller.handleSsrCache(cache);
        else pendingSsrCache = cache;
      },
      onPassiveApiResponse: (endpoint, url, payload) => {
        if (controller) controller.handlePassiveApiResponse(endpoint, url, payload);
        else pendingPassiveResponses.push({ endpoint, url, payload });
      }
    });
    async function inProcessTransport(url, headers) {
      const res = await runtime.executeEdgeFetch(url, headers);
      if (res.error && res.status === 0) {
        throw new Error(res.error);
      }
      return {
        status: res.status,
        ok: res.ok,
        bodyText: res.bodyText,
        contentType: res.contentType
      };
    }
    function mountUi() {
      if (controller || document.getElementById("betterblacar-shadow-host")) return;
      controller = mountBetterBlaCarOverlay({
        transport: inProcessTransport,
        geocodeNominatim: (query, countryCode, viewbox) => geocodeNominatim(query, {
          countryCode,
          viewbox,
          fetchFn: runtime.nativeFetch
        }),
        inIncognito: false
      });
      if (pendingHeaders) controller.handleCapturedHeaders(pendingHeaders);
      if (pendingAuthMode) controller.handleAuthMode(pendingAuthMode);
      if (pendingSsrCache) controller.handleSsrCache(pendingSsrCache);
      while (pendingPassiveResponses.length > 0) {
        const evt = pendingPassiveResponses.shift();
        controller.handlePassiveApiResponse(evt.endpoint, evt.url, evt.payload);
      }
      controller.handleUrlChanged(pendingHref ?? window.location.href);
      runtime.emitInitHints();
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountUi, { once: true });
    } else {
      mountUi();
    }
  })();
})();
/*! Bundled license information:

leaflet/dist/leaflet-src.js:
  (* @preserve
   * Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
   * (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
   *)
*/
