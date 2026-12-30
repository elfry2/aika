function addArrayElements(array, newElements) {
    return [...(new Set([...array, ...newElements]))];
}

module.exports = addArrayElements;