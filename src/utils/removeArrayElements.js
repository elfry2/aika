function removeArrayElements(array, elementsToRemove) {
    elementsToRemove = new Set(elementsToRemove);

    return array.filter(function (element) {
        return !elementsToRemove.has(element);
    });
}

module.exports = removeArrayElements;