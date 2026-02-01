"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.constructUrl = void 0;
const constructUrl = (dependencyPath) => {
    const parts = dependencyPath.split(".");
    const packageName = parts[0];
    console.log(dependencyPath);
    let baseUrl;
    switch (packageName) {
        case "pandas":
            baseUrl = "https://pandas.pydata.org/docs/index.html";
            if (parts.length > 1) {
                return `https://pandas.pydata.org/docs/reference/api/${dependencyPath}.index.html`;
            }
            return baseUrl;
        case "mediapipe":
            baseUrl = "https://developers.google.com/mediapipe/api/solutions/python/mp";
            return `${baseUrl}/${parts.slice(1).join("/")}`;
        default:
            return "www.google.com";
    }
};
exports.constructUrl = constructUrl;
//# sourceMappingURL=urlConstructor.js.map