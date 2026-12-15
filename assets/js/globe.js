/* Client globe: a 3D Earth that turns by itself and lights up the cities where Cieden's clients are.
   Every few seconds the next review comes up and the planet turns to its city; a click on a city
   or on a highlighted country shows a review from there. Plain canvas, no dependencies.
   Land outlines: Natural Earth 110m, simplified and packed as polyline strings. */
(() => {
  const sec = document.querySelector('.gl');
  if (!sec) return;
  const cv = sec.querySelector('.gl-cv'), ctx = cv.getContext('2d');
  const card = sec.querySelector('.gl-card'), q = card.querySelector('.gl-q'), av = card.querySelector('.gl-av');
  const nm = card.querySelector('.gl-wt b'), rl = card.querySelector('.gl-wt span'), lc = card.querySelector('.gl-loc');
  const count = sec.querySelector('.wb-count'), bar = sec.querySelector('.wb-track i');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180, DWELL = 6500, PAUSE = 14000, TAU = Math.PI * 2;

  // region -> [lat, lon, country]
  const PINS = {
    cal: [36.8, -119.8, 'us'], van: [49.3, -123.1, 'ca'], tx: [31.0, -97.5, 'us'], msp: [45.0, -93.3, 'us'],
    mar: [33.9, -84.5, 'us'], mia: [25.8, -80.2, 'us'], va: [37.5, -78.5, 'us'], bos: [41.5, -73.0, 'us'],
    lon: [51.5, -0.1, 'gb'], nl: [52.4, 4.9, 'nl'], bdx: [44.8, -0.6, 'fr'], es: [43.3, -2.9, 'es'],
    de: [52.5, 13.4, 'de'], fi: [60.2, 24.9, 'fi'], bg: [42.7, 23.3, 'bg'], kw: [29.4, 48.0, 'kw'],
    sa: [24.7, 46.7, 'sa'], dxb: [25.2, 55.3, 'ae'], ph: [14.6, 121.0, 'ph'], per: [-32.0, 115.9, 'au'], syd: [-33.9, 151.2, 'au']
  };
  const LAND = ["|OlLUFBBF?BAHBF?VGRM]HEGGCC@GF","rMvKEB@BJ@@CFBBCICE@EC","qPlKJ?AIKB@D","kc@dIEBOC?H@HBADDDAHQ?CE?","gj@fIA@EAA@?BJJABJBFLHDRC@CCEIGQGKK?CECAB","sj@`HEF?EC@ADEBMABJD?@DFHDBBCCE@CHC?AECAINWA?IDAF","wh@pD@@HEJMGBOL","qk@hCCB@BF?@CCACA","~k@bCyxA@B@@AGAzxACA?@B","}h@bC@?@CCB","wh@vBADB??GA@","oKjBCP@@BC?@?FT`AJBJCDWIOBSCIMCKIAC@AC?GMEJ","{b@lBCDCAEDAHGTQJ?@GJAACBA?AFMLCD@HCDBVBJDBJT@LB@H?NHHC?CJDTEDCBIBCFACA@EBBF@IK@EJF@FDC?CHIAAVGf@DNDBF\\?NFJ?JE?EEA?MBG@GL[CB@GEDDMEU?DCEOGE?MEKAKK?GEECDAA@CACC@AEIIC??AEAIFI@?CEI?AACEAIA?CDAC?WFICCBDF@??BBHe@TCCCECK?SEMGN?F","og@rAC@D?BCE@","e]pALEGAED?@","eg@lAF??CGB","mg@jA@@FKC?EH","c^pAF?CGGCQAPFBD","o\\~@G@ABR@ACE?AC","w]~@@DT??AEAC@MC","_g@`A?@LGMD","kf@x@B?BEGD","cZt@O@ACMBCBK@IBHBFCh@CLC@AFAEEI?IB?@","u`@p@BD@ECEAD","_f@t@DADIKH?@","_e@j@LDNCAAI?CC?BC?GE@CE?@H","y^ZB@BA@AG?A@","s_@VADDAN?AEQ@","ie@b@B@@GLGAAIDEDAB","q`@HAJGBEGICE?q@NIHABMBABF@ADEBEFC??BKD?@TAJIBGHAJBADD@LADEFA@BJ?CGEADMTGJGDB@EDCMA?AJ?BED?BCOEKBAB","i^KDFD@Z?@DGFCCMC?BB?@BFBGH@@GH?BBBBCCEF@@A?ABE?ED@ARD@BACG@GB?@EIYGEO@G?GEA@","e_@I?FD??BCBB@BOCI?BC@A@","mYl@F?PKXc@DKVY@CQ@YXG?ON@DE@EHC@CB@T","m\\MIDH@@D?DFD@R@AH@@CHCHB@CJ?@KFG?MEEE@E??GMA]_@C?CFKB@BB??BB@DFEF@B","s^cA?H@FBGBBCD@BHE@EAADCJD?AAEIEABEAACE??EEBAD","iSq@F@BE?KCKCBGL?FB@","fNoAF?AEEA?F","_^qAFHBECIC?@DEG?F","s\\iAHFQWADHH","o]_BGB?@FD?K","k^aBAHDAAFB??C@A@CE??ADEG?A@","k]gB@DFIG?AB","i]sCE@AAAJ@DB@?LG?IB?HFG@@DCH?AE@A@@BC?IA@CSC?","jOqC@@J??AGAE@","fRmC@?FCCAE?EBD@","bQ}CS?ABC??@GBB@HAB@@ADF@CBAL@BAACK@CABEDAAAE@","qZuCDBDA?EACMAA@DF","ze@wCB?AIGDDB","~e@eDB@@CE@","lf@iDBAAAAB","xf@oDB?CA?@","|RuDC@G?MHG@@@KBD@T@EEHABEZGCAF?HDF?IEKCSB","jR}D@?DEAEA?CJ","i]uDBDDKKMC@DP","lRsEH??AI??@","fRsE@BBGEB","u`@qG?BBBBAB@@BDA?CECC?CAE?","sG}GBB?@FBDCQE","}D}GCBO??@J?HAAC","{BqHBLRG?EW?","iAiICD?HF@@A@MGA","gb@iHBFABBBHBL@JFDA?E^BGDDLBBBCAEDA@EEAQOOAI@GMEBOKCI?GAEGAEJ?DFF?F","kAqI@DB?@EGE?D","_c@aJC@ECAHJ@DFLEBHF?@GCEIACOOH","|NsJM?DBLECAAB","lNgKLCFAM?GD","z]cKB@LCHGFA@ESBQL","`MuKBFCCE@@BQ@@DEAAH@DH?AG@?HDB?ECFAV@@CEABAEEIKCCIADD","d`@oLG?@FED@?JI@EC@","}b@uKGLJADJGF?BDCDD?UAQDGAIEC@CC?GZ","t@aLLBJ?EGBIQIE?GDBDABDF","eB{LDDFC?CIACB","fe@gMF@BA@CKCGBDB","VuMFHOA@FDDG?GJC?GJI@@DB@CBFBV@BABBF?D@BAKGEAJ?@CGABCAEK??CDCFA@AAC@ABB@GBCCGEGO?","jh@_ND@HCM?A@","xRqNBBBAACE@","nSuNFBFAECI@","|i@}NWBD@HCD@@C","hTmOABC?UDABE?E@F@JABARF@EJ@GCAME?","rBsO@DIBJF\\D^CGCPCM??CN?CEKAMDKCI@KCM?","|QyOH@@CCEE?G@@BB@","~k@gPg@L?DE@@EU?MFFBJ??FB@VE@ANADAAAH@C@BB_yA?HBH?MJ?DNAZDVJB@HCTDBCDBJ?@BHF?BI@@HD@BDABLB@FJ@@FJFHc@CIEC?CKA[QOGEIH?BDTHDIR@RLEB\\B?EJAHBV?X@v@`@K@CBG@CCI?IHADFFBTLPZTHDB?DCPH@B?BPH?BEDIL?FBDRB?IBGEABEBAB@BACE?EFCXFCA?CEEBCNFDDF?BBCDG??BE@GCK@ABJ@LLGDMR?DD@ABCB@JB?R\\TLH?BBBABBRB@HB?@E?CHALFDF@DKPMJAL?L^XBEAEDCDAFKDCF?AEF??HDP?DC?ELSNCD?NEJD?NKHS@IJO@D?CCY@C?GBEDYNHFAAI@GDGACD?DGDOF?@FHA?@N@?DBBJDTR?BNB@DAPBF?LB?@DA@F@DFFGDQFK@MFKDi@JBDAHGCCBALIHKd@B^EBIBALDXIJSB@BAB@B?EPKF@DEHAIC@?FADQ?QSAJADODGHHLD@?HHB@BF@?BTD@FTDDDVDDBJ?FSA??KLUHEBG@IBIFCBILSB?AKFLDEDIKZMP@FIFEZGBEN_@Z?BB@IHC?s@K?HJ^LRHJXRLNHDDL@BBLE@@LIPA^HNNDTP?DEJ?NVLCBDR^^RHXAVFHG@IA??EVe@Fg@R_@?QEQIK?IDKAEH[X_@G_@@EBABERBLOR?\\JTCTFJCZSBC@IHI@EHCBE@IDIAAEIAM?ODG?GEEAGGECMEAIKEAQM@ICICEMEGME?EBQ?]I]AGAQ?GAE??BEA??BB?BC@@FBB?BC?EB]FCDYHGE@ECCICK?ABM@ABI?SDGEG?E?ABAAK@ECKYAGBCCCJ?DBJ@DEH??BD?FCF?JKCEBCGGK?CEO@QGM?WFO?ICAC@Ed@SEAEEBCKA@A^F?BK@@BPDDAACFAGC@AJA?CF@FJF?@HDHAFG@@@H?HD@CFAH@EDB?D?BC?@CF@@GD?BFACBD@CDD?DADKJO?KBCVIDEA?BEDA@B@CAADAF@?FABGBCDIDE?A@@@SH@BBCFA@DE@@B@@DD@?AGBGLILCJI@GHARFNAJB?FFDH@FLABBB@BD@DDN?HD@?DGR@AKDCEO@MBCKEo@@CCAOLKJC?EIAM@BGGBQGCEOCGKQEG@ECDK?GCCOE@DEBHFAFG@?@KCKD[GQ@AAIC@KCEGAEDE?CKB@BA@ESAQ?GCFCh@DJGAGBECE_@M@CHCL@FD?BZLDJMHFFF@@LBFHADDF@N[DELHJ@HCD[GCSGOGa@Yc@OQCK?KE]AWDH@GDICKDU@c@JADTDb@ED?KDAJODACDCECQDGADEQGOBCEDCCEDCU@CBH@?BE@MAACk@IE?FBI@ECM?KCIDGEFCCAW@g@JECFEHAACBGMGEEEAS@ABFDEBAB@JIBBDNJI?KCACECBCCEH?@EGGJEOC@EC?CBBFG?@CKCQ?MBFE?Iq@ADCICm@EAA[?QCM?IEQCMBH?Q@AB]AYF@Bb@FSBGACDOCY@ABa@??E]@KBCBBBIDKBGGK@MAOBECK@BGIAgABEDUDo@?E@?DI@u@?MDIADECAi@?UBrxAB","gKiICDG@F?@HB@CHKDK?KAAOFAAEB?AGE@GAFGD@@B@KHCFIG??EM??KLAPB@DF?FHED?DKL","|VgPB@ZEKESH","~k@{P_yADF?@AtxAC","~k@{PS@RB?E","rUkP?FIEID@DGBMK?IW@IB?BDBED@BLBJ@FAJLHDJ?DB?BH@HDFFBF?FK@GLIAo@NU?@FAFEFKFEAEGBMDCKCMI?EDEHEIGDSCAU@GASHM@ANG@CBKCMKWX@DQFQBAFIB?FJDJBHDr@?DDHBRPEAKIQGK?EBDDCLIBMAGG?DE@b@LFDD?@GMET?ABVFDD?DABC?@CA@?@\\DM?N@@@A?@DDDBCCFFHAEBA?G?HDAE@CRBDTHPN?JIVBLD?BCFQ?C@CFGF@JET@@?AFF@DADCN?TJDD?LBJ?LCLGJABI@A@SCICCMYCADDF?@@HBA?NDBG@WAKDAFBXKNE@OEUDGEAGCCKAMICB?BD?AF@DADCAACBIIC?AACCDC?EFOAIDEEQ?D@ABG@E@?FC?IBCD?BIDY@G@IHC?EPC@?DDDA@O@?FEEUFCD?BGAOBKAUNMBA@CLBLZ^Bd@BLFJ@FD@@DT@VLDFBTBBHLJHJPHBHAJADC?BID?DCB?BFHJBV??NB@F@FC@@?FE@CAABLF@JF?DB@DGDE@@FHBBFJFCFCBH?HD@DJARIB[AGGEJAGGCMGBCODC@HB?CYCE@OAAMc@@KCG@ICGGq@@M?KHC?Cb@SBGAAZq@JGACBGMO@C@BDC?IC?CMIE@AC??GC?EG@A?UDE@CAADEB?FFCBF@?CB?@AFA?@DC@CHG?BDC?E@AA?NOC?@AF?TENKJELB`@KHEJANM@CA?AGDIRSDA?GHE@CBAFGFQJC?JYZERC?EFBB@ENI?ITMC?AEHGL[HGNC@EFGDKHI?EDCAM@ECU?IDKAAKBCFAABMVKLABGACJC?EHE?CJE@EHGBETAVITCJ?VGH@AD\\D?CAGIA@AZNEBFBND@BJBBBp@J@?YKI?UKEKHB@AB@DC@B@CL@AGDAH@JE?CDCKMK@ECKA@CBAEANBPAJAJG[EE??BO?\\OHACEM?IAACGC_@CKCK?EBO??@K?m@BKAw@HOEK@YEEBEA?CSFIEADKAI?_@DQ?IBHBM@[AGBICFACCO?ODG?M@W??EE?M@@FEEE?CGPG?IIEQDKFFBO@","p[gQB@QAKBGCG@EFCADGO?G@GL[F?BL?EBB@ZCx@DBCPAHEe@Aj@ABCSAZAMISCG@","bYkQFDJEMAE@","`RgQ?@X?JCACC?Q?MD","rTiQEDGESCMF@DWE[FABMAGBSBMHLB_@FIDM@BBLHTKH@@BWHCF@D\\GSLd@GHCAATG?@V@DACE_@A@AKK@CLENCCAFCLCPB\\A\\CDAGCJ?@GEGGAUADB","`XmQU?C@FBKB@DRBXI?AO?FCIC","{b@iQ\\?QCKB","hVeQFDH?BG?CKE_@BJDH@","b]{PRBBARCOOFC[A_@@OD\\FHD?@","ud@wQH@ZCAAc@B","jVwQDBRCCCKAID","gc@{QDDh@@NECEIAq@D","rWeREBBHJ?H?AEL@?E_@C","`ZaRCBMAABBBn@BJ??AOCn@?KGEAs@FJGGAG?AB","kMuP\\?@CNA?CGA?COGF?SG@Ak@Ig@COACBx@HVFVN?DOD","tVgRI@O?E@@BMB_AAIBA@PB|@?TABIFAVCACO@","`\\mR?DDBb@BH?]KUA","lVkRR?@AO?E@","pZmRL@JAEAW?B@","eEmRP@LAEADAQAABK@","lZsRT?GAM@","|VoRJ@DADEY@@B","~WqRA@j@CGAHA?Ae@BEB","gYqRj@@MIE?YB@B","qC}RYDRBBDF?BFF?PEGAZGDGUAC@K?AAK?I@","kEcSOBJBV?V??AJ?HCYAK@GCS@","yKcS\\BFACAP?[AA@KCK@@@","_XwRf@?LCDEH?e@Ga@J@D","vT}RIBXFL?P?FC?AECL@LGKEG?BAQ?IB[BEB","bPwSu@@@Bl@DQ?^FLDl@BK?D@EB`@HA@K??@RBfAA?CMABEYBHEL?SECAJCBC[@MCl@?LANE@Co@EQBECYCuA@","vE{Sq@DNBhA?y@BMAG@HB{@EW@CBb@FX?Q?NJ?FIDX@ODADH?KFP?GB@@T@IB?BNAB@SDCDL@NGADFB_@?j@L^BRHNDZBFD?BBDJDADFNH?JEN?ZWBC?GJECEDCGGKCEITDHA?ECCU@RGLAGERQHA?CTCx@?VGe@Cr@C?C{@GCATAECg@EBCk@CW?I@SCo@DRCACYC[?KA{A?"];
  const CNT = {"ca":["t]gKVKLABGACJC?EHE?CCC?ELCJOPINDJGNA?kAc@DOEK@YEEBEA?CSFIEADKAI?_@DQ?IBHBM@[AGBICFACCO?ODG?M@W??EE?M@@FEEE?CGPG?IIEQDKFFBO@?FIEID@DGBMK?IW@IB?BDBED@BLBJ@FAJLHDJ?DB?BH@PLBF?FK@GLIAo@NU?@FAFEFKFEAEGBMDCKCMI?EDEHEIGDSCAU@GASHM@ANG@CBKCMKWX@DQFQBAFIB?FJDJBHDr@?DDHBRPEAKIQGK?EBDDCLIBMAGG?DE@b@LFDD?@GMET?BC?IJCJNDBX?NHN@B?ADZFDAGK@MFC?ADC@?BCZID@RARCBEB??BzE?","~SsNECI?FDFA","|ReQHCACU?MD?@Z?","`SoNACE@BBBA","jVwQDBRCCCKAID","lVkRR?@AO?E@","dWuRI@@BJ@DADEO?","`UsQ`@ABIFAVCACi@BE@@BMB_AAIBA@PBp@?","xZqRK@B@L@JAQC","vZuRI@T?KA","zLyKHJCCE@@BQ@@DEAAH@DH?AG@?HDB?ECFAV@@CEABAEEIKKGA@?@","~SgOQBABE?E@F@JABARF@EJ@GCAME?ABC?C@","tRaQGC[FABMAGBSBMHLB_@FIDM@BBLHTKH@@BWHCF@D\\GSLTANEHCAATG?@V@DACE_@A@AACIGBEZGCAFCLCPBz@EDAGCJ?@GEGGAUADBEDGESCMF@DOA","rVqQ_@BJDH@FDH?BG?CKE","t]_R]KUA?DDBb@BH?","d`@oLG?@FED@?JI@EC@","jYyRe@BGDj@CGAHA?A","z]cKB@LCHGFA@ESBQL","j]sQ_@@OD\\FHD?@RBBARCOOFC[A","|Y}QMAABBBn@BJ??AOCn@?KGEAs@FJGGAG?EF","rYgQG@GL[F?BL?EBB@ZCx@DBCPAHEe@Aj@ABCSAZAMISCG@B@QAKBGCG@EFCADGO?","bXeQFCICU?C@FBKB@DJB`@I?AO?","rYkQO?FDJEC?","rWeREBBHJ?H?AEL@?E_@C","~VcSMCBAQ?IB[BEBIBXF^?FC?AECL@LGEA","zUoSo@EQBECYCs@?wAB@Bl@DQ?^FLDl@BK?D@EB`@HA@K??@RBfAA?CMABEYBHEL?SECAJCBC[@MCl@?LANE@C","xQ{OLB@CCEE?G@@B","`WkPCBB@ZEKEOD","bOmKM?GDLCFA","~NwJABM?DBJC@ACA"],"us":["t]gK{E??CC?CDSBS@EA[HCBA?EB?@GBALDJA@]G@EC?OAOIY?ECKOKB?HEFVFDF?BABC?@CA@?@\\DM?N@@@A?@DDDBCCFFHAEBA?G?HDAE@CRBDTHPN?JIVBLD?BCFQ?CFK@?F@JEV@AF@?J?DCJ?J@RL@FAF@?JCBIJODAD?BDFABABIJGL??BT?\\I?AR@?CHGNC@EFGDKHI?EDCAM@ECU?IDKAAKBCFAABM","ze@_DEBFB@EACA@","~e@eDB@@CE@","nf@mDABB??AAA","xf@qD@@@?CA","rh@cNE@A@D@HCGA","he@oMGBLDBA@CKC","fb@mP?jAO@KFOEQHKNMB?DBBJE@EHGBETAVITCJ?VGH@AD\\D?CAGIA@AZNEBFBND@BJBBBb@HN@YKI?MGGCEKHB@AB@DC@B@CL@AGDAH@JE?CDCACIIK@ECKA@CBAEANBPAJAJG[EE??BO?\\OHACEM?IAACGC_@CKCK?EBO??@K?m@BKASB","|i@}NWBD@HCD@@C"],"fr":["|Ka@HPJACIBKCEG@IH","q@kKMBBJD?DD?BCAABAD@@ADC??BFBNAJB?BH@FCB@LCBCCCAOLKJC?EIAM@BGGBQGCEEAABA?IDOB","eAuIEA?D@DB?@EAC"],"ae":["{KaEA@Q?OOA@ADB??DB@BJVCBI"],"kw":["_KoFCJD?@CF?EGE?"],"de":["oBmLAB@@GND?NDADGBBD?DDAL@?@NCF@CKHABA@E?KC?ACAKG@EC@GK??BG@?@KCKD"],"bg":["uDaJABS?MCIBDHABDAHB?BD?DAJ@?EBACGBCAC"],"nl":["w@kL?@@F@BB?AFHEL@CAGKQC"],"es":["z@gH?CCC@AAEBEC?AIAC@CH@@CD@?CBCKEo@@CBMBCAGBIA?BFDH@FLABBB@BD@DDN?HD@?DGF?"],"au":["}c@dIC??H@HBADDDAHQ?CKBKC","q^`GNDBF\\?NFJ?JE?EEA?GDUL[CB@GEDDMAK?CCE?DCEOGE?MEKAKK?GEECDAA@CACC@AEIIC??AEAIFI@?CEI?AACEAIA?CDAC?WFICCBDF@??BBHe@TCCCECK?SEMGNCLCAEDAHGTQJ?@GJAACBA?AFMLANCDB\\NRFP?FB@H?NHHC?CJDTEDCBIBCFACA@EBBF@IK@EJF@FDC?CHIAAVGf@D"],"gb":["p@mLHAAC@EE?GDBD","VkL?CDCHCAC@ABB@GBCCGEGO?FHOA@FDDG?GJC?GJI@@DB@CBFBV@BABBF?D@BAKGEAJ?@CGABCAEK?"],"ph":["e]eBBEG?AB@DBC","s]oACGC?@DEG?FFHBE?A","s^cA?H@FBGBBCD@BHE@EAADCJD?AAEIEABEAACE??EEBAD","s\\iAHFQWADHH","q]qC?BAD@DB@?LG?IB?HFG@@DCH?AE@A@@BG?EA@CSI@AA?@","o]{A?CGB?@FD?G","k^aBAHDAAFB??C@A@CE??ADEG?A@"],"fi":["cFgP?DKBFDIHDDGDBDKD@BXLh@DJGAGBECE_@M@CLG?KTGCAGBS?GACEKCIBBD"],"sa":["wGiFG?ECEACCFGQEUFUNU@ABE?ADKF?HCDE?CLWBAACDDNVFVBD@DHB?@AV?@A@DBBLYHEBG@IBIFCBILSB?AI"]};

  // ---- geometry: decode, densify (so edges bend with the sphere) and turn into unit vectors
  const vec = (lat, lon, out) => { const c = Math.cos(lat * RAD); out.push(c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)); };
  function ring(str) {
    const pts = []; let i = 0, x = 0, y = 0;
    const next = () => { let r = 0, s = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    while (i < str.length) { x += next(); y += next(); pts.push([x / 4, y / 4]); }
    const out = []; let area = 0, ux = 0;
    pts.forEach((p, k) => {
      const a = pts[k ? k - 1 : pts.length - 1], dl = ((p[0] - a[0] + 540) % 360) - 180;   // shortest way across the antimeridian
      area += ux * p[1] - (ux + dl) * a[1]; ux += dl;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dl), Math.abs(p[1] - a[1])) / 3));
      for (let s = 1; s <= n; s++) vec(a[1] + (p[1] - a[1]) * s / n, a[0] + dl * s / n, out);
    });
    return { v: new Float32Array(out), dir: area < 0 ? -1 : 1 };    // -1: clockwise
  }
  const land = LAND.map(ring);
  const cnt = Object.fromEntries(Object.entries(CNT).map(([k, r]) => [k, { rings: r.map(ring), a: 0 }]));
  Object.entries(PINS).forEach(([k, p]) => { const v = []; vec(p[0], p[1], v); p.push(v); });

  // ---- reviews, in the order they are shown: one per region in turn, west to east
  const all = [...sec.querySelectorAll('.gl-all li')].map(li => {
    const t = s => (li.querySelector(s) || {}).textContent || '';
    return { c: li.dataset.c, q: li.querySelector('blockquote').textContent.trim(), n: t('.n'), r: t('.r'), l: t('.l') };
  });
  const regions = Object.keys(PINS).sort((a, b) => PINS[a][1] - PINS[b][1]);
  const seq = [];
  for (let round = 0; seq.length < all.length; round++) regions.forEach(k => { const m = all.filter(r => r.c === k)[round]; if (m) seq.push(m); });

  // ---- state
  let w = 0, h = 0, dpr = 1, ink = '28,28,31', visible = false, lon0 = 0, lat0 = 0.4, last = 0, nextAt = 0, cur = -1;
  const acc = (() => { const hx = getComputedStyle(document.documentElement).getPropertyValue('--c-purple').trim(); return [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)).join(','); })();
  let hits = [], paths = {}, active = null;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ink = (getComputedStyle(sec).color.match(/\d+/g) || [28, 28, 31]).slice(0, 3).join(',');
  }

  function show(i, now) {
    cur = (i + seq.length) % seq.length;
    const r = seq[cur]; active = r.c;
    card.classList.remove('is-in'); void card.offsetWidth;
    q.textContent = r.q;
    nm.textContent = r.n || r.r; rl.textContent = r.n ? r.r : ''; lc.textContent = r.l;
    av.textContent = r.n ? r.n.split(' ').map(s => s[0]).slice(0, 2).join('') : '';
    av.classList.toggle('is-anon', !r.n);
    card.classList.add('is-in');
    count.innerHTML = `<b>${cur + 1}</b> / ${seq.length}`;
    bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = reduce ? 'none' : `wb-fill ${(nextAt - now) / 1000}s linear forwards`;
    if (reduce) { lon0 = PINS[active][1] * RAD; lat0 = clampLat(PINS[active][0]); draw(now); }
  }
  const clampLat = d => Math.max(-0.3, Math.min(0.75, d * RAD * 0.7));
  const go = (i, now = performance.now()) => { nextAt = now + DWELL; show(i, now); };
  const pick = (k, now = performance.now()) => {     // click on a region: its next review
    const idxs = seq.map((r, i) => r.c === k ? i : -1).filter(i => i >= 0);
    const at = idxs.indexOf(cur), i = seq[cur] && seq[cur].c === k ? idxs[(at + 1) % idxs.length] : idxs[0];
    nextAt = now + PAUSE; show(i, now);
  };

  function draw(now) {
    const R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
    const cl = Math.cos(-lon0), sl = Math.sin(-lon0), ct = Math.cos(lat0), st = Math.sin(lat0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // sphere
    const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
    sea.addColorStop(0, 'rgba(255,255,255,.7)'); sea.addColorStop(1, `rgba(${ink},.05)`);
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();

    // outlines: clip every ring at the horizon (z = 0) and follow the rim between the cut points
    const trace = (rings) => {
      const p = new Path2D();
      rings.forEach(({ v, dir }) => {
        const n = v.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
        let front = 0;
        for (let i = 0; i < n; i++) {
          const x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2];
          const z1 = -x * sl + z * cl;
          X[i] = x * cl + z * sl; Y[i] = y * ct - z1 * st; Z[i] = y * st + z1 * ct;
          if (Z[i] >= 0) front++;
        }
        if (!front) return;
        const out = [];
        for (let i = 0; i < n; i++) {
          const a = (i + n - 1) % n, za = Z[a], zb = Z[i];
          if ((za >= 0) !== (zb >= 0)) {                       // edge crosses the horizon
            const t = za / (za - zb), x = X[a] + (X[i] - X[a]) * t, y = Y[a] + (Y[i] - Y[a]) * t, d = Math.hypot(x, y) || 1;
            out.push([x / d, y / d, 1]);
          }
          if (zb >= 0) out.push([X[i], Y[i], 0]);
        }
        let first = true;
        const put = (x, y) => { const px = cx + x * R, py = cy - y * R; if (first) { p.moveTo(px, py); first = false; } else p.lineTo(px, py); };
        out.forEach((pt, i) => {
          const nx = out[(i + 1) % out.length];
          put(pt[0], pt[1]);
          if (pt[2] && nx[2]) {                                 // rim to rim: go along the circle, not straight
            const a1 = Math.atan2(pt[1], pt[0]); let da = (Math.atan2(nx[1], nx[0]) - a1) % TAU;
            const short = Math.atan2(Math.sin(da), Math.cos(da));
            if (Math.abs(short) < 0.6) da = short;                 // a small bite out of the rim
            else if (dir < 0 && da > 0) da -= TAU; else if (dir > 0 && da < 0) da += TAU;   // otherwise the rim runs the way the ring does
            const m = Math.ceil(Math.abs(da) / 0.1);
            for (let s = 1; s < m; s++) put(Math.cos(a1 + da * s / m), Math.sin(a1 + da * s / m));
          }
        });
        p.closePath();
      });
      return p;
    };
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = `rgba(${ink},.2)`; ctx.fill(trace(land), 'evenodd');
    paths = {};
    for (const k in cnt) {
      const c = cnt[k], on = active && PINS[active][2] === k;
      c.a += ((on ? 1 : 0.5) - c.a) * 0.12;
      const p = trace(c.rings); paths[k] = p;
      ctx.fillStyle = `rgba(${acc},${c.a.toFixed(3)})`; ctx.fill(p, 'evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.8; ctx.stroke(p);
    }
    // soft rim shading
    const rim = ctx.createRadialGradient(cx, cy, R * 0.62, cx, cy, R);
    rim.addColorStop(0, `rgba(${ink},0)`); rim.addColorStop(1, `rgba(${ink},.08)`);
    ctx.fillStyle = rim; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // city markers
    hits = [];
    let chip = null;
    Object.entries(PINS).forEach(([k, p]) => {
      const v = p[3], x1 = v[0] * cl + v[2] * sl, z1 = -v[0] * sl + v[2] * cl;
      const y2 = v[1] * ct - z1 * st, z2 = v[1] * st + z1 * ct;
      if (z2 <= 0.04) return;
      const vis = Math.min(1, z2 / 0.25), px = cx + x1 * R, py = cy - y2 * R, on = k === active, r = R * (on ? 0.022 : 0.015);
      hits.push({ k, x: px, y: py });
      const ph = ((now / 2200) + (on ? 0 : PINS[k][1] / 360)) % 1;
      ctx.lineWidth = 1.5;
      for (let j = 0; j < (on ? 2 : 1); j++) {
        const t = (ph + j * 0.5) % 1;
        ctx.strokeStyle = `rgba(${acc},${((1 - t) * (on ? 0.7 : 0.35) * vis).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, r + t * R * (on ? 0.1 : 0.05), 0, TAU); ctx.stroke();
      }
      ctx.save(); ctx.globalAlpha = vis; ctx.shadowColor = `rgba(${ink},.3)`; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
      ctx.fillStyle = on ? `rgb(${acc})` : '#fff'; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.lineWidth = 2; ctx.strokeStyle = on ? '#fff' : `rgb(${acc})`; ctx.stroke(); ctx.restore();
      if (on) chip = { x: px, y: py - r - 12, vis };
    });
    if (chip && seq[cur]) {
      const t = seq[cur].l, fs = 12;
      ctx.save(); ctx.globalAlpha = chip.vis; ctx.font = `600 ${fs}px Gilroy, sans-serif`;
      const tw = ctx.measureText(t).width + 20, bx = Math.min(w - tw - 4, Math.max(4, chip.x - tw / 2)), by = chip.y - 26;
      ctx.shadowColor = `rgba(${ink},.2)`; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 26, 13); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.fillStyle = `rgb(${ink})`; ctx.textBaseline = 'middle'; ctx.fillText(t, bx + 10, by + 13.5);
      ctx.restore();
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now >= nextAt) go(cur + 1, now);
    const p = PINS[active], target = p[1] * RAD + (now - (nextAt - DWELL)) / 1000 * 0.03;   // keeps turning slowly while it waits
    let d = target - lon0; d = Math.atan2(Math.sin(d), Math.cos(d));
    const k = 1 - Math.exp(-dt * 2.4);
    lon0 += d * k; lat0 += (clampLat(p[0]) - lat0) * k;
    draw(now);
    if (visible && !reduce) requestAnimationFrame(frame);
  }

  // ---- input
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = (x, y) => hits.reduce((b, h) => { const d = Math.hypot(h.x - x, h.y - y); return d < 22 && (!b || d < b.d) ? { k: h.k, d } : b; }, null);
  const region = (x, y) => { for (const k in paths) if (ctx.isPointInPath(paths[k], x, y, 'evenodd')) return k; return null; };
  const hit = (x, y) => { const n = near(x, y); if (n) return n.k; const c = region(x, y); return c ? Object.keys(PINS).find(k => PINS[k][2] === c && seq.some(r => r.c === k)) : null; };
  cv.addEventListener('click', e => { const k = hit(...at(e)); if (k) pick(k); });
  cv.addEventListener('pointermove', e => { cv.style.cursor = e.pointerType === 'mouse' && hit(...at(e)) ? 'pointer' : ''; });
  const step = d => { const now = performance.now(); nextAt = now + PAUSE; show(cur + d, now); };
  sec.querySelector('.gl-prev').addEventListener('click', () => step(-1));
  sec.querySelector('.gl-next').addEventListener('click', () => step(1));

  new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(cv);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !reduce) { last = performance.now(); nextAt = last + DWELL; requestAnimationFrame(frame); }
  }, { rootMargin: '100px' }).observe(sec);
  resize();
  go(0);
  lon0 = PINS[active][1] * RAD; lat0 = clampLat(PINS[active][0]);
  draw(performance.now());
})();
