/* Client globe: a 3D Earth that turns by itself and lights up the cities where Cieden's clients are.
   Every few seconds the next review comes up and the planet turns to its city; a click on a city
   or on a highlighted country shows a review from there; the planet can also be dragged. Plain canvas, no dependencies.
   Land outlines and country borders: Natural Earth 110m, simplified and packed as polyline strings. */
(() => {
  const sec = document.querySelector('.gl');
  if (!sec) return;
  const cv = sec.querySelector('.gl-cv'), ctx = cv.getContext('2d');
  const card = sec.querySelector('.gl-card'), q = card.querySelector('.gl-q'), av = card.querySelector('.gl-av');
  const nm = card.querySelector('.gl-wt b'), rl = card.querySelector('.gl-wt span'), lc = card.querySelector('.gl-loc');
  const count = sec.querySelector('.wb-count'), bar = sec.querySelector('.wb-track i');
  const reduce = document.documentElement.dataset.perf === 'lite' || matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  const BORDERS = ["r_@uLCC?ELCFIBEFADCBCF@FBDCDCFAF??m@?]","h\\cGI?IA?@KBQDO?E??CM?A@CBE@ADABC@G@CEE?E@CDCDCBADABE@E@A?","nUmB?AAAA?AA","`VsB?AAA@ACEI??C@A@ABAC??CG?E?","fU_C@??G?E","hUsBA@A?A@?@CAA??@?@","xTgBA??AA??CA?A?AAA@?AA?AA?AA??AA?A@AAA?AAA?A?","vSaA?AAA?A@??CC?","|SwA@@@??AB?@?BA@@","hReA@@AB@@@?@B","xP}AD@@B@@B@?D@BC@?@A@AB@@?@A@A@I?E?CFCAE?C?C@@B@@?DADA@?@BBA@A@AF","xQ@?D@BHFFBDD@DBB@CBAB@?CAA?A","jPvAB?B??KDBF?@CD?ACBCBGAA?AEA@EAA?CIEE?AAE?","vOvLBAH??O","dP`LD?RA@C?ED?@A@IEACE@CCECK@CCA?ABAACBA@ICA@IAGAEEC@G?EEE@EEG?G@ABMCG?GAEEGEC@C?A?MICAG?A","rMnGAE?A?GCG?E","tLlE?DFFD?F?FCEK?AFCHED?NM","pM`DCB@HG@CAE@AB?D?BC?AAC@?B@D@B","|MaADB@@CB@@D??B@@ED","bMO@@BAB@@@B??@B?DC?C@CAEAC@C@??C@AB?","rLQBAB?B??@?@?@BA","|Ka@BF@DBBB??A@A@BBA","{[k@?B@DB??@BC","p@mLDAB?AC@E","dCkBI??ACAA@A?C?A@B@B?BA@@@?@?D?","{GcG?D?@","gFfFA@@B@@B@@@@@DECECCC?C@","dA}E?@?JX??TD?@B?J\\?@@","dA{E]R","`BsBAB?BC@?B?@","lBcB?@?B@?B@@?BB","zAcB?BA?AAA?A@A@AACAA?A@A@A@?@?B?AA@?@A@","zAu@AA?CCCCC","bA}@?@?B?BA@A?CB?B@??F","cAgH@BAF@DDD?DGB?@CBCL","{AiG?FB@@@D@?B?BB@","iE{FBBA@@DAD?Z?\\","a@yC?RBB?DF?H@B@D?","AwB?BABCD?BI??D","Tg@?CBEAICE@K","Go@@A@E?CAE@C@E?E@C?A","GwA@BA@CB?BA?@RAB","Q_BAAA?EB","[}AAEAC?CAAI?G@ABC?CAIBC?CCE?AAC@E@ECA?","eHoD\\?^?^?","uBuDAJC@?@C@@BBN?HHFBJC@?DC??B","}D{CA^FABD@DA@@@?B@@?BAAAB?BC@@@","yB{@BF@@?D?B?@CB?BCBA@AB?@","yAQ?HJ?@?","gBQ?BABEAA@BHCBAD@D@BF?BC?BD?@@ADDB","_CQCGECC@E?","uDyAABCD?@?B?@A@","cHsBG@CECBCAA@E?GBA@A@CDA@","yI{ABB","kFHA@EA","sFHAB?B@@","_EvA?@?B?B?@?BN??VCFEB","yDjCEAE?A@?@","_GtE@BB?BC?AAC?AA?C?","iElCCD?@CBGHC??@ADE@E@","qFzB?BGAC@?@C@C@?H?D@DA@?B@@@BFH","eGtED?","fAoIAAC?ABC?AAC?AB@B?D@??BB?CD@DA@@@@@?B","WsIH@FCB@LCBC","oAwLD@DA","q@kKC@I@BD?D","oBmLAB@@CBAB@@CD","kA{JA@@@C?C?","sAwJC@AAG?A@I@","}CsLI@M?C?A@?BAB?@B@AB?BCD?@B@FDAB@?FCB@BAD@BA@?@?@CD?@ADA?@BA?AD?BA","aEmMGAA@G@E?","_F{MA@DBAFB@","aFaMG@?@E?E@AB@@EBA@?@E@A@B?D?@@A@AD","w@kL?@@F@BB?AF","q@uK@B","o@qKA@?B","iDyLG@C@?@?@","gD_MIAM?E?A?C@GB","uCkK@??@@?@@B@B??@","gCcK?B","oDcKE@?@D@@DDDD?D?D@@@DADCB?@A","sCsI?ADABC@ABA@ABCACA@AAC?E@E?C@","sDgK@@@@@@FA@?@@B?B@B?F@@?BA","cCsJD@?BB??@@?BA?@D?","sEaKC@A@A@ED?B@@AB","cF}IB?DCH@B@J?DA@@@C","uDaJ@@?@CBB@?B?@@?","uD_KC?C?E?A@CAE?AAA?","}F_LC?AAA?G?EB@@?@E?CB@@K@EACBC?KB?@@BAB@@F@B@?B","_FoIDAHB?BD?DAD@D??EBA","wDiI@?@?B?@@D@","oEmIC@@B@@","gDeI?@@?@B@B","kIkIG?GB","_I{IG?K@IBA@CAG@ABE@@?CB@@B?DC@@","cFgP?DKBFDIHDDGDBDKD@BFBPH","{G{F?BBJ","uHkGCH","_KoFD?DF","cKoFBC?C@??EBEHCBGAECA@EBADI","oLiHEAECE?A?E?IBE?IFC?AD","gLeC@CDM","uIaCCC@ACCA@AAI?A@E?C?A@C?EIEAWC","eDgPIBKB?JCB","cKcFD?@CF?","{KeEB@@A","_MoEA@","cMgEB?@DA?B@?B@B?@","gKsJB?ACDED?DECE@?EIGDAEOIK?QDIBGCK?KBAAI?ACJEGC@AGADECA]ACASCECM@CFGAIB?BG?SGB@IDQTCEKDKAC?CDC@C@I?CB","wPqIA?DDE@CAIDHBD?B??AACJ@@DBBD?@@E@ADDF","sOiH@ABA@BD@@DB@D@@@D@FC","}OiHC@CAC?AAC?AAACAAC@?@A??FA@CAC?CCE?G?","aSqI@@JB@@H@BBF?D@F@A@@@","mQ{HAFA?C??BAB","sQeGEB","iWaFA@B@ADDAJDABDD?BBFDA?F@@ABB@","_U_FF?HADCD?@CDAFCDCB@","eUyEEECAE@C?C@","aVeD?EC@?E","iWaFE?ABC@?D?DFF@FI?ADC@@FE@C@EA?@","_XcDCB?BE?@F?FGCC?C?AAE?ED?FEF?D@BFAH@DDAH","iXkD?@C??GCA","{YqB?D?HLDCBF?FB","qXsDCAE?G?ECC@G@@BCBG@","qXq@BBB?@CDC@@","o\\a@F?H?@F@BDHD@FA@?DBB?D@DC?E","}TiKGAOEKCE@I?CBG?K@GEBCGGI@G@G@ADKBEAKAG@EBEBG?I?EAK?IEE?CBIA","a^_IECICCEC@G?@CKCCCEB","a_@sH?@B?D?@BB?","g^fA?B","gb@R?X?X","_Bf@ACA?C@","wCeJA?@@CB?B@?","cKmIB@@@B?BC@?","qIiHBDB@ABBHPF","}GiG@?","eGyGA@AAA??@A?A?","yC{IA@A?A@A??@","gJiIA@A@@@E@B@C@C@?D","t]gKU?W?G?W?W?W?W?Y?[?O??CC??DC?C@I?E@G?I@A?EAG@GBE@E@A@A@A?A@?@C??@GBAD?F@BBB?B@?A@A?A?ICG?IC?A?A@ACAG?G?AAIECAK?M??AC?AACCAEEEA@E?C@?HCB","sHoCBBD@B@?DBJA@","}J_ATVH?FDB?B@","mI_@B?BAFB@@B?@?@?B?HGB?BA","yHd@JG?E\\O","dA}E?DD?@@B?@AF?@F@?BHJF@JBB?@P?","wAuMCEECCIDC?KCEG?CCBAKKGGEEG?ACO??CE?","aIpADDF@D?@@D?@@HAD?","eGhACBAD@@@DAF@@@FC@","sGzA@DAHC?ABCB?JB?@DBC@EAC?CBA@@BC","uF[?HC?BB@@BB?B@D@@?D","sFR?@A@?@@@BB@BB?","aDuIAAAAA?A@A@A??@@@","|PoC?A@AAAAC@C","gK{A?B?F?BBDDD","jPjC@BB@","wGkFDM","}GeG@@","}GiGACCC?ABA","{GcG@?@DA?@@?@CA","}GeG?C","gFkACA?ACAEBC?CEEC@E@AE??AC?@DADCB?@?BA?","_EcACCAEACEAA@CDA?AAE@","oGa@BBD?D@DAB@","}EkAA?G?","_Hc@JABB","}Ge@?CBA","oGlA@AFA","sGzA@I@C","PyGCD?BAHC?@B","HaGH@B@D??DFBBBD@F@LD?F","yQiHEB","uRkGCB","mR{GIH@D","}U}EEAGEGCG@CCCD@@G@","hMo@?FD@A@@BCD","nLm@BD?DCD@@","jMYA??BED","pLY?B@B","uIwA@BCBABC@YHE?","mI_@DH?ZCF","mR{GBB","kGoJAAE@A??@A?","yQaGDB?DFFDFFFH?FFEB?DCBAFP?BB","dNi@A@BBF@D@@@FADA?@C@@BADE?A@D@@B@@D@@@D?DC","eJ}HA?A@C??@CB","sJuH@?","gJiIJ@","{IgIA@?BE@A@","eJ}HD@CH@@CD","eJiHB@@AHAB@","qIiHF@B?H@D?BAHB@A?B@@@@","uHkGNHFC","yHaG@@NBGF@@@@D@@@B@F?","sJgFLATOJEHA","_LwCWGEOBE","yLuD@@VCBG?A","iN}GBH@DC@BBADADE??DFF","eNmFCBCBGB?DC@?BJB@H","}OiHD?B?","sOiH?EHCFCDAHE@GBAF?BA?EHCFBDB?BF?","wQkHA@","yQiHD@B@F?H@BBA@?BBBAB@@F?ADB@BB?B@BBAD@?@D?BB@DHBD??@DAF@LC","mQ{HN@HAF??CI?AA","yTiKDDD??FBBNADLB@N@ELB@?D","aSqIBABAJAL?@?JAB@@BLAB?@B","wPqIB@JB@DB?@CH?@EB??GFEL?H@FGDAJE@?RB?\\","_MiIB?DEDAF@B@","eR}GG@","gSqFBBBFG@GBIDK?CBE?I@E?AA@E?C","eUyE?@G@CAG@E??E@A","_U_FE??D","eVoDBMB@?BBCACCACEDAF?D?@EB?DC@DEBDB@@E@@BCD?F","iXkDFD@@","_XcDB@BBD?BF@@AFEDCBBF@@ABCDAB?BADBFBF","qXsDCDCFI?ADBB@@GBGHCFEBAD?F","{YqBFABBDA","u_@sI?@","yEkMC@?BCB","aFaMHBB@","}F_LD?B@?B@AF@@AB?@?D?HAFAD?BBB?","sE{L?@DB@BF@F?","eDgPCAGBKAG@GACEKCIBBD","cFgPGAKA","sEaKA?EAE@C@A@?@C@?@C@@@A?@@BA@?@?A@@@@B@?","aFkJC@CAA@","uDaJ@AA?@A@@DA?CDA?ABC","gDeIBA?C?A","kDqI@?B@?@@?","cDmI?C@?@A","_DsI@??ABB?@","qDqI@?B?","aDuI@@","yC{I@?@@@B","wCeJCCBA@C","wBwKB?@?@?D@@@D@A@?BC@C@","kBgK@B@@?B?@BA@?D@F??@BAB?","kA{JFA@@D?","gCcKBAB?DA@?DBDC","gC_K?@D?A@@D","aCuJ@?D?B@F?","mBsJ?BAB","sAwJ@B@@DA@BB?@ABBB?BA","{@{J@?B??@DB?BCAAB","u@oJ?@AB@@ADC??B","o@qK@@?B","m@kKFCB?DCBA@?@C","q@uKDABCF@D?","f@gEJ?C`@Cb@A?@D^?@@@?D?BAB??DB@","`BsBBEDEBABAD?@@BAB@","kAqFAD?B?D?B?B?DBBED?@ABC?EBCB","_B{DZNTNJ@","a@yCF@?EB?DC@AXQZQ","uBuDB@DCJC","gEoD?NH??B","}D{C^O^OFD","uDyAB@BBDFFBF?@?A@BBB@HB@A@?@@D?","yB{@AABE?ABABCACC?A?C?BG?C?EBC","sBeB@??@","qBcBAB?BFD@B?B@@@DBB@B@@?BD@BAB?BB@?BF@D","zAcB@?B??@@?DAB?","~@qA@??BA@AFB??@?@?@@?","bA}@@?@B@?@AACBC@?@?","pAcA@@?C@AAA@C@AF?@@@??@@@B@","AwBB?@?B?FB@@DB?@B@BA@@@DDD?@@B?D","j@qA@?@@@C@?@??@D?B?","Q_B@@B@@B@?","GwAF?","TmADAB@@@BA@CB?","?wAB?@?B?L??BAD","[}A?BAB@BA@BB@@@D?D?J","_CQ?BDAFAH?","gBQD?B?B?","yAQJ?","}DeAEBCB?@EBCBABEB?@","yEi@@?B?D?B??@B?@?HBBA@DDAD?DCDAB@BB?D","cHsB@FBFBBBD?@B@@H","oGkA?D@@B@@BC?CBABC@CF","qIcBC?AA","uIwA@?@?B??A?CAAAC","oGF?GACCEAEBG?CBE","uF[DE@AB?B?@@BADE","sC[?BBD?B@F?B?@?B@@DB@BBF?D@@BBDD@A?AD?@B@A","gBd@@@@@?B@?","kFH@@?D@??B","gFTAB?H","iFb@AF?B?BEBCH","uF`AB?H@@?@DA@@H@FC@C@A?AFD?BC@CD?@EDBDA@CD?B??A@?","_EvABAD@@?@??G@C@CAE@A?EH??AB?B@@B@@BA@@D?BC@A@E@CTAB@@?B?","sFRBA@DDA","sFHAAG?Q?","eGhABADA@ABA","iGnBVD?D","qFzBD@B@@B@?FDBD@?@AH?@?","yDjCLBRADC^?@@BCD?B?B@","gElCB@@?D@@CJBD??ZF??V","kFnDJDFD@D@@B@@B?@D@D?BABAB@@BB@BBB?@A?EBE@A","yFpDB?B?BA@?","_GtE?C@C","}FlE?AAI@CBK","hUmC?AA?A?ACA?","hUsB?A?ACACC","vOI@C@A@@N??DC??B@AB@?DC@?B?BBT","nP`@BC@?EGDCD?@?B@DADG@ABCBC@@","xQ@BABC@@FA@AFE","vOtDD?BIBIAEBC?EBE","pM`D?CDCF?LBBD?BBH","tLlECACB?FDBDBFDJJ","lMpFEAGFCAGDEBCDBBCB","jPjCCGBEAC?AAC?G?CACDK","iBkBEFA?","q@kK@?@?","qJuHD?BC@C","sJuHIEA?A@@BEBA?","lBcBLA@@B?B?","_DdE?\\FBB?DA@?@CBABB","tNpD?AH?BDBEHADF","jPvAE?C?AAECCAKA@DAB@BIFG@C@C@C@E?C@?BAB?@@?AHO?@DA@C@AD@D@BABB@","lM~CB@","_ReHADC@","yRgG?B","yRcGD??@","sRaGAB","uR}F?@A?","wR{FAB","yRwFC??@","}RuFC@","aSsFE@","eHkJ@@A@","yTiKC?ADEBK@EDBHCBI@I?IDC?CFCBI?O@IAG@KBI?CBIEKAK?IAEECA?ABCCCE?G@GCKCEEEAI?G??AFEDAD@F?B?@CEGCE","e\\oKIBIE?AGICA?CBAECIAI?K@GBCFCBABCFM@GDCFK?ECMABFB@@HDDF?F@AF?FB??B","{GiG?@@?","yQsGFABBADCD","iRwGB@F@B?"];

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
  function line(str) {                                   // an open polyline (a border), densified the same way
    const out = []; let i = 0, x = 0, y = 0, a = null;
    const next = () => { let r = 0, s = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
    while (i < str.length) {
      x += next(); y += next();
      const p = [x / 4, y / 4];
      if (a) { const dl = ((p[0] - a[0] + 540) % 360) - 180, n = Math.max(1, Math.ceil(Math.max(Math.abs(dl), Math.abs(p[1] - a[1])) / 3)); for (let s = 1; s <= n; s++) vec(a[1] + (p[1] - a[1]) * s / n, a[0] + dl * s / n, out); }
      else vec(p[1], p[0], out);
      a = p;
    }
    return new Float32Array(out);
  }
  const land = LAND.map(ring), borders = BORDERS.map(line);
  const cnt = Object.fromEntries(Object.entries(CNT).map(([k, r]) => [k, { rings: r.map(ring), a: 0 }]));
  Object.entries(PINS).forEach(([k, p]) => { const v = []; vec(p[0], p[1], v); p.push(v); });

  // ---- reviews, in the order they are shown (see below)
  const all = [...sec.querySelectorAll('.gl-all li')].map(li => {
    const t = s => (li.querySelector(s) || {}).textContent || '';
    return { c: li.dataset.c, img: li.dataset.img, q: li.querySelector('blockquote').textContent.trim(), n: t('.n'), r: t('.r'), l: t('.l') };
  });
  const regions = Object.keys(PINS).sort((a, b) => PINS[a][1] - PINS[b][1]);
  const sweep = [];
  for (let round = 0; sweep.length < all.length; round++) regions.forEach(k => { const m = all.filter(r => r.c === k)[round]; if (m) sweep.push(m); });
  // the first five reviews have a photo; after that photo and text-only reviews alternate for as long as photos last
  const photos = sweep.filter(r => r.img), plain = sweep.filter(r => !r.img);
  const seq = photos.splice(0, 5);
  while (photos.length || plain.length) { if (plain.length) seq.push(plain.shift()); if (photos.length) seq.push(photos.shift()); }

  // ---- state
  let w = 0, h = 0, dpr = 1, ink = '28,28,31', visible = false, lon0 = 0, lat0 = 0.4, last = 0, nextAt = 0, cur = -1;
  const acc = (() => { const hx = getComputedStyle(document.documentElement).getPropertyValue('--c-purple').trim(); return [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)).join(','); })();
  let hits = [], paths = {}, active = null, hold = 0, vLon = 0, vLat = 0, drag = null;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ink = (getComputedStyle(sec).color.match(/\d+/g) || [28, 28, 31]).slice(0, 3).join(',');
  }

  // One portrait per location. Shared locations follow the selected review.
  const portraits = new Map(), featured = new Map();
  let preview = -1, pausedAt = 0, hoverAt = 0, lastDraw = 0;
  const emphasis = new Map();
  seq.forEach((review, i) => {
    if (!review.img) return;
    if (!featured.has(review.c)) featured.set(review.c, i);
    const image = new Image();
    image.onload = () => { if ((reduce || preview >= 0) && cur >= 0) draw(performance.now()); };
    image.src = `assets/img/reviews/avatars/${review.img}.webp`;
    portraits.set(i, image);
  });

  function renderCard(i) {
    const r = seq[i];
    card.classList.remove('is-in'); void card.offsetWidth;
    q.textContent = r.q;
    nm.textContent = r.n || r.r; rl.textContent = r.n ? r.r : ''; lc.textContent = r.l;
    av.textContent = r.n ? r.n.split(' ').map(s => s[0]).slice(0, 2).join('') : '';
    av.classList.toggle('is-anon', !r.n);
    if (r.img) { const im = new Image(); im.src = `assets/img/reviews/avatars/${r.img}.webp`; im.alt = ''; im.width = im.height = 44; av.textContent = ''; av.appendChild(im); }
    card.classList.add('is-in');
    count.innerHTML = `<b>${i + 1}</b> / ${seq.length}`;
  }

  function show(i, now) {
    cur = (i + seq.length) % seq.length;
    hold = 0;
    const r = seq[cur]; active = r.c;
    if (r.img) featured.set(active, cur);
    preview = -1;
    bar.style.animationPlayState = 'running';
    renderCard(cur);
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
    const R = Math.min(w, h) * 0.45, cx = w / 2, cy = h / 2;
    const cl = Math.cos(-lon0), sl = Math.sin(-lon0), ct = Math.cos(lat0), st = Math.sin(lat0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // sphere: soft grey ball, lit from the top left
    const sea = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R * 1.02);
    sea.addColorStop(0, '#fdfdfd'); sea.addColorStop(.6, '#f1f1f2'); sea.addColorStop(1, '#e0e0e2');
    ctx.save(); ctx.shadowColor = `rgba(${ink},.1)`; ctx.shadowBlur = R * 0.1; ctx.shadowOffsetY = R * 0.04;
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.restore();

    // outlines: cut every ring at the horizon (z = 0). The visible bits of a ring are joined along the rim:
    // from where a piece leaves the disc, go round the rim the way the ring turns (all land rings run one way,
    // lakes the other) to the nearest point where a piece comes back in.
    const trace = (rings) => {
      const p = new Path2D();
      rings.forEach(({ v, dir }) => {
        const n = v.length / 3, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
        let back = -1;
        for (let i = 0; i < n; i++) {
          const x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2];
          const z1 = -x * sl + z * cl;
          X[i] = x * cl + z * sl; Y[i] = y * ct - z1 * st; Z[i] = y * st + z1 * ct;
          if (Z[i] < 0) back = i;
        }
        const put = (x, y, first) => { const px = cx + x * R, py = cy - y * R; if (first) p.moveTo(px, py); else p.lineTo(px, py); };
        if (back < 0) { for (let i = 0; i < n; i++) put(X[i], Y[i], !i); p.closePath(); return; }     // whole ring in view
        const pieces = []; let cur = null;                       // start on a hidden point so every piece is whole
        for (let k = 1; k <= n; k++) {
          const i = (back + k) % n, a = (i + n - 1) % n;
          if ((Z[a] >= 0) !== (Z[i] >= 0)) {
            const t = Z[a] / (Z[a] - Z[i]), x = X[a] + (X[i] - X[a]) * t, y = Y[a] + (Y[i] - Y[a]) * t, d = Math.hypot(x, y) || 1;
            if (Z[i] >= 0) cur = { pts: [[x / d, y / d]] };            // comes into view
            else { cur.pts.push([x / d, y / d]); pieces.push(cur); cur = null; }   // goes out of view
          }
          if (Z[i] >= 0 && cur) cur.pts.push([X[i], Y[i]]);
        }
        pieces.forEach(q => { const f = q.pts[0], l = q.pts[q.pts.length - 1]; q.ea = Math.atan2(f[1], f[0]); q.xa = Math.atan2(l[1], l[0]); });
        const used = new Set();
        pieces.forEach(start => {
          if (used.has(start)) return;
          let q = start, guard = pieces.length + 1;
          q.pts.forEach((pt, i) => put(pt[0], pt[1], q === start && !i));
          used.add(q);
          while (guard--) {
            let best = null, bd = 9;                              // nearest way in, going round the rim the way the ring turns
            pieces.forEach(r => { if (used.has(r) && r !== start) return; let d = dir < 0 ? q.xa - r.ea : r.ea - q.xa; d = ((d % TAU) + TAU) % TAU; if (d < bd) { bd = d; best = r; } });
            const m = Math.ceil(bd / 0.1);
            for (let s = 1; s < m; s++) { const ang = q.xa + (dir < 0 ? -bd : bd) * s / m; put(Math.cos(ang), Math.sin(ang)); }
            if (!best || best === start) break;
            q = best; used.add(q); q.pts.forEach(pt => put(pt[0], pt[1]));
          }
          p.closePath();
        });
      });
      return p;
    };
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(150,150,156,.3)'; ctx.fill(trace(land), 'evenodd');
    // country borders: thin lines on the land
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.8; ctx.beginPath();
    borders.forEach(v => {
      let pen = false;
      for (let i = 0; i < v.length; i += 3) {
        const x = v[i], y = v[i + 1], z = v[i + 2], z1 = -x * sl + z * cl, Z = y * st + z1 * ct;
        if (Z < 0) { pen = false; continue; }
        const px = cx + (x * cl + z * sl) * R, py = cy - (y * ct - z1 * st) * R;
        if (pen) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        pen = true;
      }
    });
    ctx.stroke();
    paths = {};
    for (const k in cnt) {
      const c = cnt[k], on = active && PINS[active][2] === k;
      c.a += ((on ? 1 : 0.4) - c.a) * 0.12;
      const p = trace(c.rings); paths[k] = p;
      ctx.fillStyle = `rgba(${ink},${(c.a * 0.1).toFixed(3)})`; ctx.fill(p, 'evenodd');
    }
    // shading towards the edge, as on the reference ball
    const rim = ctx.createRadialGradient(cx - R * 0.15, cy - R * 0.2, R * 0.5, cx, cy, R);
    rim.addColorStop(0, `rgba(${ink},0)`); rim.addColorStop(1, `rgba(${ink},.07)`);
    ctx.fillStyle = rim; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();

    // Project the same coordinates as the map. Scale and fade at the horizon.
    hits = [];
    let chip = null;
    const selected = preview >= 0 ? preview : cur;
    const base = Math.max(14, Math.min(24, R * .084));
    const pins = [];
    const ease = reduce ? 1 : 1 - Math.exp(-Math.max(0, now - lastDraw) / 105);
    lastDraw = now;
    Object.entries(PINS).forEach(([k, p]) => {
      const i = k === active ? cur : featured.get(k);
      if (i == null) return;
      const v = p[3], x1 = v[0] * cl + v[2] * sl, z1 = -v[0] * sl + v[2] * cl;
      const y2 = v[1] * ct - z1 * st, z = v[1] * st + z1 * ct;
      if (z <= 0) return;
      const t = Math.min(1, z / .34), vis = t * t * (3 - 2 * t);
      const on = i === selected, image = portraits.get(i);
      const ready = image && image.complete && image.naturalWidth;
      if (!ready && !on) return;
      const previous = emphasis.get(i) || 0;
      const scale = previous + (Number(on) - previous) * ease;
      emphasis.set(i, scale);
      const r = ready ? base * (.62 + .38 * z) * (1 + .24 * scale) : 0;
      pins.push({ i, k, image, on, r, vis, x: cx + x1 * R, y: cy - y2 * R });
    });

    // Keep nearby faces apart without moving the selected city.
    pins.sort((a, b) => Number(b.on) - Number(a.on));
    pins.forEach((pin, index) => {
      for (let n = 0; n < index; n++) {
        const other = pins[n], dx = pin.x - other.x, dy = pin.y - other.y;
        const distance = Math.hypot(dx, dy), gap = pin.r + other.r + 5;
        if (distance >= gap || !distance) continue;
        pin.x += dx * (gap / distance - 1);
        pin.y += dy * (gap / distance - 1);
      }
    });
    for (const { i, k, image, on, r, vis, x, y } of pins.reverse()) {
      if (on) chip = { x, y: y - r - 9, vis };
      if (!r) continue;
      if (vis > .28) hits.push({ i, k, x, y, r });
      ctx.save();
      ctx.globalAlpha = vis;
      ctx.shadowColor = `rgba(${ink},.24)`; ctx.shadowBlur = 9 * dpr; ctx.shadowOffsetY = 3 * dpr;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.shadowColor = 'transparent';
      if (on) { ctx.lineWidth = 2.5; ctx.strokeStyle = `rgb(${acc})`; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x, y, r - 2, 0, TAU); ctx.clip();
      const size = Math.min(image.naturalWidth, image.naturalHeight);
      ctx.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2,
        size, size, x - r, y - r, 2 * r, 2 * r);
      ctx.restore();
    }
    if (chip && seq[cur]) {
      const t = seq[selected].l, fs = 12;
      ctx.save(); ctx.globalAlpha = chip.vis; ctx.font = `600 ${fs}px Gilroy, sans-serif`;
      const tw = ctx.measureText(t).width + 20, bx = Math.min(w - tw - 4, Math.max(4, chip.x - tw / 2)), by = Math.max(4, chip.y - 26);
      ctx.shadowColor = `rgba(${ink},.2)`; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 26, 13); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.fillStyle = `rgb(${ink})`; ctx.textBaseline = 'middle'; ctx.fillText(t, bx + 10, by + 13.5);
      ctx.restore();
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (preview >= 0) {
      if (now - hoverAt < 650) draw(now);
      if (visible && !reduce) requestAnimationFrame(frame);
      return;
    }
    if (now >= nextAt && !drag) go(cur + 1, now);
    if (drag) { /* the hand is turning it */ }
    else if (now < hold) {                                   // let go: coast, then stay where the user left it
      lon0 += vLon * dt; lat0 = Math.max(-1.1, Math.min(1.1, lat0 + vLat * dt));
      const f = Math.exp(-dt * 3); vLon = vLon * f + 0.03 * (1 - f); vLat *= f;
    } else {
      const p = PINS[active], target = p[1] * RAD + (now - (nextAt - DWELL)) / 1000 * 0.03;   // keeps turning slowly while it waits
      let d = target - lon0; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = 1 - Math.exp(-dt * 2.4);
      lon0 += d * k; lat0 += (clampLat(p[0]) - lat0) * k;
    }
    draw(now);
    if (visible && !reduce) requestAnimationFrame(frame);
  }

  // ---- input
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const near = (x, y) => hits.reduce((b, h) => { const d = Math.hypot(h.x - x, h.y - y); return d < Math.max(14, h.r) && (!b || d < b.d) ? { k: h.k, i: h.i, d } : b; }, null);
  const region = (x, y) => { for (const k in paths) if (ctx.isPointInPath(paths[k], x, y, 'evenodd')) return k; return null; };
  const hit = (x, y) => { const n = near(x, y); if (n) return n.k; const c = region(x, y); return c ? Object.keys(PINS).find(k => PINS[k][2] === c && seq.some(r => r.c === k)) : null; };
  function hover(i) {
    if (preview === i) return;
    const now = performance.now();
    if (preview < 0) pausedAt = now;
    if (i < 0) nextAt += now - pausedAt;
    hoverAt = now;
    preview = i;
    bar.style.animationPlayState = i < 0 ? 'running' : 'paused';
    renderCard(i < 0 ? cur : i);
    draw(now);
  }
  cv.addEventListener('pointerleave', () => hover(-1));
  // drag to turn the planet: the ball follows the pointer, then coasts and stays where it was left
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() }; cv.setPointerCapture(e.pointerId); vLon = vLat = 0; });
  cv.addEventListener('pointermove', e => {
    if (drag) {
      const now = performance.now(), dt = Math.max(1, now - drag.t) / 1000, dx = e.clientX - drag.x, dy = e.clientY - drag.y, R = Math.min(w, h) * 0.45;
      drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
      if (drag.moved < 4) return;
      hover(-1);
      const dl = -dx / R, dp = dy / R;
      lon0 += dl; lat0 = Math.max(-1.1, Math.min(1.1, lat0 + dp));
      vLon = vLon * 0.6 + dl / dt * 0.4; vLat = vLat * 0.6 + dp / dt * 0.4;
      nextAt = now + PAUSE; hold = Infinity; cv.style.cursor = 'grabbing';
      if (reduce) draw(now);
    } else if (e.pointerType === 'mouse') {
      const pos = at(e), pin = near(...pos);
      cv.style.cursor = pin || hit(...pos) ? 'pointer' : 'grab';
      hover(pin ? pin.i : -1);
    }
  });
  const release = e => {
    if (!drag) return;
    const moved = drag.moved >= 4; drag = null; cv.style.cursor = '';
    if (moved) { hold = performance.now() + PAUSE; if (Math.abs(vLon) > 6) vLon = Math.sign(vLon) * 6; if (Math.abs(vLat) > 6) vLat = Math.sign(vLat) * 6; }
    else {
      const pos = at(e), pin = near(...pos);
      if (pin) {
        const now = performance.now();
        nextAt = now + PAUSE;
        show(pin.i, now);
      } else {
        const k = hit(...pos);
        if (k) pick(k);
      }
    }
  };
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', () => { hover(-1); drag = null; hold = 0; });
  const step = d => { const now = performance.now(); nextAt = now + PAUSE; show(cur + d, now); };
  sec.querySelector('.gl-prev').addEventListener('click', () => step(-1));
  sec.querySelector('.gl-next').addEventListener('click', () => step(1));

  new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(cv);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) hover(-1);
    if (visible && !reduce) { last = performance.now(); nextAt = last + DWELL; requestAnimationFrame(frame); }
  }, { rootMargin: '100px' }).observe(sec);
  resize();
  go(0);
  lon0 = PINS[active][1] * RAD; lat0 = clampLat(PINS[active][0]);
  draw(performance.now());
})();
