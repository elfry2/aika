function removeArrayElements(array, elementsToRemove) {
    const elementsToRemoveSet = new Set(elementsToRemove);

    return array.filter(function (element) {
        return !elementsToRemoveSet.has(element);
    });
}

module.exports = removeArrayElements;