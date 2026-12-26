/* 점괘를 부를 수 있는 나라. Claude API가 되는 나라 목록(https://platform.claude.com/docs/en/api/supported-regions, 2026. 12. 26. 확인)과, 그 나라에 딸린 지역.
   목록에 없는 곳(중국 본토, 홍콩, 마카오, 러시아 등)에서는 부수기와 도감만 되고 점괘는 부르지 않는다. 목록이 바뀌면 여기를 고친다. */
const LIST = 'AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CO KM CG CD CR CI HR CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VN ZM ZW'.split(' ');
const PART = 'PR GU VI AS MP GL FO GP MQ GF RE YT NC PF PM WF BL MF AW CW SX BQ GG JE IM GI BM KY VG TC AI MS FK AX SJ CK NU TK NF CX CC'.split(' ');
const OPEN = new Set([...LIST, ...PART]);
export const allowed = cc => !cc || cc === 'XX' || OPEN.has(cc); // 나라를 모르면(XX) 막지 않는다. 토르(T1)는 목록에 없으니 막힌다
