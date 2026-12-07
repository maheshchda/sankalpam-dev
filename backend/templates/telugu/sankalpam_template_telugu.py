# -*- coding: utf-8 -*-
"""
Telugu generic Sankalpam template (same content as sankalpam_template_telugu.txt).

Traditional order: invocation, time of Brahma, place, panchang of the moment, the karta
(gotra, name, family), purpose, deity and closing. Every value comes from
app.services.template_service.get_all_variables in the same words as the pooja page
(app.services.sankalpa_text). Status: draft, needs a pandit's review (docs/sankalpam-accuracy.md).

Loaded as Python so the text is always UTF-8 in source and importable without path/encoding issues.
"""

SANKALPAM_TEMPLATE_TELUGU = """{{invocation}}

మమోపాత్త సమస్త దురితక్షయ ద్వారా
శ్రీ పరమేశ్వర ప్రీత్యర్థం
శుభే శోభనే ముహూర్తే
శ్రీ మహావిష్ణోరాజ్ఞయా ప్రవర్తమానస్య
అద్య బ్రహ్మణః ద్వితీయ పరార్ధే
శ్వేతవరాహ కల్పే
వైవస్వత మన్వంతరే
అష్టావింశతితమే కలియుగే
ప్రథమ పాదే

{{geographical_reference}}
{{location_city}} నగరే
{{geographical_feature}}

అస్మిన్ వర్తమాన వ్యావహారిక చాంద్రమానేన
శ్రీ {{samvathsarE}} సంవత్సరే
{{ayanam}}
{{rithou}}
{{mAsE}} మాసే
{{pakshE}} పక్షే
{{thithou}} తిథౌ
{{vAsara}}
{{nakshatra}} నక్షత్రే
{{yoga}} యోగే
{{karaNa}} కరణే
ఏవం గుణ విశేషణ విశిష్టాయాం శుభతిథౌ

{{karta_lines}}
{{sankalpa_intent}}
ధర్మార్థ కామ మోక్ష చతుర్విధ ఫల పురుషార్థ సిద్ధ్యర్థం

{{devata_preetyartham}}
{{sankalpa_closing}}
"""
