import { DEFAULT_CONTENT_WIDTH, LARGE_DOCUMENT_SIZE } from './constants.js';

export function virtualOptions(view) {
    let options = view._props.virtualizeTopLevel;
    if (!options || options.enabled === false ||
        !Number.isFinite(options.threshold) || options.threshold < 0 ||
        !Number.isFinite(options.overscanPx) || options.overscanPx < 0)
        return null;
    return options;
}

// The block count the caller passes is a threshold on top-level nodes, which
// misses a document that carries its weight in the text of a few blocks. The
// fragment keeps its size, so this read is constant time however much text the
// document holds.
export function shouldVirtualizeDocument(view, options) {
    let doc = view.state.doc;
    return doc.childCount > options.threshold ||
        doc.content.size > LARGE_DOCUMENT_SIZE;
}

export function topLevelIndexAtPos(doc, pos) {
    if (!doc.childCount)
        return -1;
    let $pos = doc.resolve(Math.max(0, Math.min(pos, doc.content.size)));
    let index = $pos.index(0);
    return index < doc.childCount ? index : doc.childCount - 1;
}

export function isTopLevelUpdater(updater, view) {
    return updater.top.parent == null && updater.top.node.type == view.state.schema.topNodeType;
}

export function topLevelIndexForUpdater(updater, view, pos) {
    return isTopLevelUpdater(updater, view) ? topLevelIndexAtPos(view.state.doc, pos) : -1;
}

export function topLevelDescAtIndex(view, index) {
    if (index < 0)
        return null;
    let state = view._virtualization;
    let desc = state && state.topLevelDescs[index];
    return desc && desc.parent == view.docView ? desc : null;
}
