// The crossing: a field way crosses the dyke, at its rear edge the
// signpost with three arms (flat boards without writing; the arms with
// their words are HTML, anchor einstiege-wegweiser). The tractor makes a
// short stop before it.

import { registriere } from 'kn/szene/buehne';
import { PLAN } from 'kn/szene/plan';
import { baueWegweiser } from 'kn/szene/bauten';

registriere('einstiege', {
  aufbau(welt) {
    baueWegweiser(welt, PLAN.orte.wegweiser);
  },
});
