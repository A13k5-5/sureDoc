"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constructUrl = void 0;
const constructUrl = (dependencyPath) => {
    const parts = dependencyPath.split(".");
    const packageName = parts[0];
    let baseUrl;
    if (packageName === "pandas") {
        baseUrl = "https://pandas.pydata.org/docs/index.html";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://pandas.pydata.org/docs/reference/api/${dependencyPath}.html`;
    }
    else if (packageName === "mediapipe") {
        baseUrl = "https://ai.google.dev/edge/mediapipe/solutions/guide";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://developers.google.com/mediapipe/api/solutions/python/mp/${parts.slice(1).join("/")}`;
    }
    else if (packageName === "numpy") {
        baseUrl = "https://numpy.org/doc/stable/";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://numpy.org/doc/stable/reference/generated/${dependencyPath}.html`;
    }
    else if (packageName === "matplotlib") {
        baseUrl = "https://matplotlib.org/stable/";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://matplotlib.org/stable/api/_as_gen/${dependencyPath}.html`;
    }
    else if (packageName === "sklearn") {
        baseUrl = "https://scikit-learn.org/stable/";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://scikit-learn.org/stable/modules/generated/${dependencyPath}.html`;
    }
    else if (packageName === "tensorflow" || packageName === "tf") {
        baseUrl = "https://www.tensorflow.org/api_docs/python/";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://www.tensorflow.org/api_docs/python/${parts.join("/")}`;
    }
    else if (packageName === "torch" || packageName === "pytorch") {
        baseUrl = "https://pytorch.org/docs/stable/";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://pytorch.org/docs/stable/generated/${dependencyPath}.html`;
    }
    else if (packageName === "cv2" || packageName === "opencv") {
        baseUrl = "https://docs.opencv.org/4.x/d1/dfb/intro.html";
        if (parts.length === 1) {
            return baseUrl;
        }
        return `https://docs.opencv.org/4.x/search.html?q=${parts.slice(1).join(".")}`;
    }
    else if (isKeyword(packageName)) {
        return `https://docs.python.org/3/reference/simple_stmts.html#${dependencyPath}`;
    }
    return "www.google.com";
};
exports.constructUrl = constructUrl;
const isKeyword = (dependency) => {
    return ['assert', 'pass', 'del', 'return', 'yield', 'raise', 'continue'].includes(dependency);
};
//# sourceMappingURL=urlConstructor.js.map