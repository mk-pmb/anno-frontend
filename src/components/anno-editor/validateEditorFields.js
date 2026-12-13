// -*- coding: utf-8, tab-width: 2 -*-
'use strict';

const fixupReplyMode = require('./fixupReplyMode.js');


function orf(x) { return x || false; }


const vali = function validateEditorFields(editor, anno) {
  const { l10n } = editor;
  if (!l10n) { throw new Error('Use .collectProblemsList for stubbing!'); }
  const problems = vali.collectProblemsList(editor, l10n, anno);

  if (!problems.length) {
    console.debug('validateEditorFields: OK!');
    return true;
  }
  let msg = '• ';
  msg += problems.join('\n' + msg);
  console.warn('validateEditorFields:', msg, anno);

  const appCfg = editor.$store.state;
  if (appCfg.uiDebugMode) {
    msg += ('\n\n<uiDebugMode> Enter "!" to '
      + 'ignore and continue despite validation failure');
    return (window.prompt(msg, '') === '!');
  }

  window.alert(msg); // eslint-disable-line no-undef,no-alert
  return false;
};


const noProblem = Object.freeze({}); /* A token that can be used to void
    linter complaints. Saves us some duplicate expressions or temporary
    variables if the same expression would otherwise have to be repeated
    as condition of an if statement. */



Object.assign(vali, {

  noProblem,


  collectProblemsList(editor, l10n, anno) {
    const problems = [];
    if (!anno) { problems.push('No annotation given!'); }
    if (!l10n) { problems.push('Need a l10n function. `String` might do.'); }

    function mf(x) { problems.push(mf.pre + l10n(x)); }
    mf.pre = l10n('missing_required_field');

    if (!anno['dc:title']) { mf('annofield_title'); }
    if (!anno.rights) { mf('annofield_rights'); }
    if (!orf(anno.creator).id /* Agent ID */) { mf('author_identity'); }

    function validateList(func, listName, items) {
      if (!items) { return; }

      function complain(idx, item, msgVoc, detail) {
        if (!msgVoc) { return; }
        if (msgVoc === noProblem) { return; }
        if (detail === noProblem) { return; }
        let trace = listName + ': #' + (idx + 1);
        const descr = (item['dc:title'] || item.value || '');
        if (descr) { trace += ' (' + JSON.stringify(descr) + ')'; }
        let msg = trace + ': ' + l10n(msgVoc);
        if (detail) { msg = msg.replace(/[: ]*$/, ': ') + detail; }
        problems.push(msg);
      }

      [].concat(items).forEach(function check(item, idx) {
        const bad = complain.bind(null, idx, item);
        func(item, bad, idx);
        bad('corrupt_data', item['ubhd:lintfail'] || noProblem);
      });
    }

    validateList(function checkOneTarget(tgt, complain) {
      complain(tgt[':ANNO_FE:unconfirmed']
        && 'generic_list_item_pls_confirm_or_remove');
      complain(tgt.scope && (!tgt.source) && 'corrupt_data',
        'Target with scope needs a source.');
      complain(tgt.id && tgt.source && 'corrupt_data',
        'Target with ID must not have a source.');
      complain(tgt.id && tgt.scope && 'corrupt_data',
        'Target with ID must not have a scope.');
    }, l10n('targets_list_headline'), anno.target);

    let firstTextualBody = false;
    validateList(function checkOneBody(body, complain) {
      if ((!firstTextualBody) && (body.type === 'TextualBody')) {
        firstTextualBody = body;
      }
      if (body.purpose === 'classifying') {
        complain(vali.verifyClassifyingBody(body));
      }
    }, l10n('annofield_body'), anno.body);

    if (firstTextualBody.value) {
      if (!anno['dc:language']) { mf('text_body_language'); }
    }

    const store = orf(editor.$store);
    const appCfg = orf(store.state);
    if (appCfg.editMode) {
      const vueStoreUpdates = fixupReplyMode(appCfg, anno);
      if (vueStoreUpdates) {
        if (store) { store.commit('FLAT_UPDATE_EDITOR_ANNO', vueStoreUpdates); }
        problems.push(l10n('reply_target_restored'));
      }
    }

    if (orf(editor.previewWarnings).found) {
      if (editor.getActiveTabTopic() !== 'preview') {
        problems.push(l10n('preview:sus:mustView'));
      }
    }

    return problems;
  },


  verifyClassifyingBody(body) {
    if (!body.source) { return 'semtag_no_source_for'; }
    return '';
  },


});


module.exports = vali;
