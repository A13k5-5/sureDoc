"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constructUrl = void 0;
const constructUrl = (dependencyPath) => {
    const parts = dependencyPath.split(".");
    const packageName = parts[0];
    console.log(dependencyPath);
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