// -*- coding: utf-8, tab-width: 2 -*-

const crc32 = require('lighter-crc32');
const isStr = require('is-string');

function arrLast(a) { return ((a && a.length) ? a[a.length - 1] : undefined); }


const EX = {

  crc32hex8(s) { return EX.padStart('00000000', crc32(s).toString(16)); }, /*
    ^-- Argument type should be obvious from this file's name already. */

  fileBaseName(path) { return arrLast(EX.strSplitAtLast('/', path)); },

  padStart(pad, text) { return (pad + text).slice(-pad.length); },

  strSplitAtLast(mark, text) {
    if (!isStr(text)) { return false; }
    const l = text.lastIndexOf(mark);
    return (l >= 0 ? [text.slice(0, l), text.slice(l + 1)] : [text]);
  },





};





module.exports = EX;
