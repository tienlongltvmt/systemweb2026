import { makeStyles } from "@material-ui/core/styles";

export default makeStyles((theme) => ({
  /* ======= SLIDER ======= */
  sliderWrapper: {
    width: "100%",
    // maxWidth: "1296px",
    height: "470px",
    margin: "0 auto",
    borderRadius: "24px",
    overflow: "hidden",

    "& .slick-list": {
      borderRadius: "24px",
      overflow: "hidden",
      WebkitOverflowScrolling: "touch",
      WebkitMaskImage: "-webkit-radial-gradient(white, black)",
    },
    "& .slick-track": { display: "flex" },

    "& .slick-slide": {
      display: "flex !important",
      justifyContent: "center",
      alignItems: "center",
      height: "470px !important",
      position: "relative",
      borderRadius: "24px",
      overflow: "hidden",
    },

    "& .slick-list, & .slick-track, & .slick-slide, & .slick-slide > div": {
      height: "470px !important",
      width: "100%",
    },
    "& .slick-slide img": {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      borderRadius: "24px",
      display: "block",
    },

    /* Dots không hiển thị ký tự thừa và căn phải */
    "& .slick-dots": {
      position: "absolute",
      zIndex: 5,
      bottom: 16,
      right: 40,
      left: "auto",
      width: "auto",
      margin: 0,
      padding: 0,
      textAlign: "right",
      listStyle: "none",
    },
    "& .slick-dots li": {
      display: "inline-block",
      margin: "0 4px",
      width: 6,
      height: 6,
      listStyle: "none",
    },
    "& .slick-dots li button": {
      padding: 0,
      width: "100%",
      height: "100%",
      fontSize: 0, // tắt ký tự mặc định
      lineHeight: 0,
    },
    "& .slick-dots li button:before": {
      content: '""',
      display: "block",
      width: 6,
      height: 6,
      borderRadius: 34,
      background: "rgba(255,255,255,0.5)",
      opacity: 1,
    },
    "& .slick-dots li.slick-active": { width: 30 },
    "& .slick-dots li.slick-active button:before": {
      width: 30,
      height: 6,
      borderRadius: 34,
      background: "#fff",
    },

    [theme.breakpoints.down("sm")]: {
      height: "374px",
      "& .slick-list, & .slick-track, & .slick-slide, & .slick-slide > div": {
        height: "374px !important",
      },
    },
  },

  /* ======= TEXT UTILS ======= */
  lineClamp2: {
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    textOverflow: "ellipsis",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
  },

  clickable: { cursor: "pointer" },

  /* ======= SLIDER OVERLAY + IMAGE ======= */
  dashboardCardImage: {
    position: "relative",
    // maxWidth: "1296px",
    height: "470px",
    borderRadius: "24px",
    overflow: "hidden",
    display: "flex",
    // width: "1296.066px",
    width: '100%',
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "stretch",
  },

  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "40%",
    background: "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0))",
    borderRadius: "0 0 24px 24px",
  },
  overlayContent: {
    position: "absolute",
    bottom: "24px",
    left: "40px",
    right: "40px",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    zIndex: 2,
  },

  /* ======= LAYOUT ROOT ======= */
  container: {
    // width: "1296px",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "60px",
    alignSelf: "stretch",
    fontFamily: "Inter, sans-serif",
    marginBottom: "74px",
  },
  dashboardContainer: {
    // width: "1296px",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "60px",
    alignSelf: "stretch",
    fontFamily: "Inter, sans-serif",
  },

  /* ======= SLIDER OVERLAY CONTENT ======= */
  dashboardCardAdvertiseContainer: {
    display: "flex",
    padding: "24px 40px",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "16px",
    alignSelf: "stretch",
  },
  advertiseHeader: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "12px",
    alignSelf: "stretch",
  },
  advertiseFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
  },
  advertiseHeaderTagContainer: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  advertiseHeaderTag: {
    borderRadius: "12px",
    background: "#F6F6F6",
    display: "flex",
    padding: "6px 12px",
    justifyContent: "center",
    alignItems: "center",
  },

  /* Tiêu đề overlay: khung + text clamp 2 dòng */
  advertiseHeaderAdvertiseTitle: {
    display: "inline-flex",
    alignItems: "center",
    maxWidth: "760px",
    padding: "8px 12px",
    borderRadius: "12px",
    minWidth: 0, // cho phép clamp trong flex
  },
  advertiseTitleText: {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    wordBreak: "break-word",

    color: "#FFF",
    fontSize: "28px",
    fontWeight: 600,
    lineHeight: 1.3,
  },

  followerContainer: { display: "flex", alignItems: "center", gap: "20px" },
  avatar: {
    display: "flex",
    width: "24px",
    height: "24px",
    justifyContent: "center",
    alignItems: "center",
    aspectRatio: "1/1",
  },
  userName: { color: "#FFF", fontSize: "14px", fontWeight: 500, lineHeight: "normal" },
  numberCount: { color: "#FFF", fontSize: "14px", fontWeight: 400, lineHeight: "normal" },
  sliderActive: { width: "30px", height: "6px", borderRadius: "34px", background: "#FFF" },
  slider: { width: "6px", height: "6px", borderRadius: "34px", background: "rgba(255,255,255,0.5)" },

  /* ======= WORK + THANKS ======= */
  dashboardCardWork: {
    display: "flex",
    alignItems: "flex-start",
    gap: "48px",
    alignSelf: "stretch",
    flexWrap: 'wrap',
  },
  dashboardCardWorkGroup: { 
    display: "flex", flexDirection: "column", gap: "60px", flex: 1,
  },
  heading4: { color: "#151515", fontSize: "20px", fontWeight: 600, lineHeight: "140%" },
  workGroup: { display: "flex", alignItems: "center", gap: "20px" },
  workItem: {
    width: "264px",
    display: "flex",
    padding: "28px",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderRadius: "16px",
    boxSizing: "border-box",
  },
  p14Regular: { color: "#151515", fontSize: "14px", fontWeight: 400, lineHeight: "150%" },
  heading2: { color: "#151515", fontSize: "28px", fontWeight: 600, lineHeight: "120%" },
  workIconItem: {
    display: "flex",
    width: "54px",
    height: "54px",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    borderRadius: "6666px",
    background: "#FFF",
  },
  dashboardCardThanksGroup: {
    display: "flex",
    padding: "20px",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "10px",
    borderRadius: "20px",
    border: "1.5px dashed #B3CFE7",
    "& > div": { alignItems: "center", display: "flex", gap: "24px" },
  },
  imgCardThanksGroup: { width: "124px", height: "124px" },
  titleThanksGroup: { color: "#151515", fontSize: "18px", fontStyle: "italic", lineHeight: "140%", fontWeight: 600 },
  contentThanksGroup: { color: "#151515", fontSize: "18px", fontStyle: "italic", lineHeight: "140%", fontWeight: 400 },
  customP2: { color: "#151515", fontSize: "22px", lineHeight: "140%" },

  /* ======= BIRTHDAY ======= */
  dashboardCardBirthdayGroup: { display: "flex", flexDirection: "column", width: "410px", gap: "16px" },
  birthdayHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" },

  birthdayScroll: {
    maxHeight: "310px",
    overflowY: "auto",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    WebkitOverflowScrolling: "touch",
    paddingRight: 6,
    transform: "translateZ(0)",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    "&::-webkit-scrollbar": { display: "none" },
    "@media (hover: hover) and (pointer: fine)": {
      scrollbarWidth: "thin",
      "&::-webkit-scrollbar": { width: 6, height: 6, display: "block" },
      "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,.25)", borderRadius: 999 },
      "&::-webkit-scrollbar-track": { background: "rgba(0,0,0,.08)", borderRadius: 999 },
    },
  },

  birthdaySpecial: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px",
    borderRadius: "12px",
    background: "linear-gradient(90deg,#E6F4FF,#fff)",
    marginBottom: "8px",
  },

  birthdayItem: {
    position: "relative",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    borderRadius: "16px",
    background: "#fff",
    "&:not(:last-of-type)::after": {
      content: '""',
      position: "absolute",
      bottom: 0,
      left: "50%",
      transform: "translateX(-50%)",
      width: "92%",
      borderBottom: "1px dashed #E3E3E3",
    },
  },

  birthdayUser: { display: "flex", alignItems: "center", gap: "16px" },
  birthdayAvatar: { width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover" },
  birthdayName: { fontSize: "16px", fontWeight: 500, color: "#151515" },
  birthdayDate: { fontSize: "14px", fontWeight: 400, color: "#97A3B2" },

  birthdayBtn: {
    border: "1px solid #005FAF",
    borderRadius: "20px",
    padding: "6px 12px",
    color: "#005FAF",
    background: "#fff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
  },

  p14Medium: { color: "#005FAF", textAlign: "right", fontSize: "14px", fontWeight: 500, lineHeight: "150%" },
  dashboardCardBirthdayCard: {
    width: "100%",
    height: "360px",
    flexShrink: 0,
    borderRadius: "16px",
    border: "1px solid #E3E3E3",
    background: "#fff",
  },
  dashboardCardBirthdayCardActive: {
    position: "relative",
    width: "410px",
    height: "85px",
    borderRadius: "16px",
    background: "lightgray url('8588328 1.png') no-repeat center center / cover",
    "& > div": { width: "410px", position: "absolute", bottom: "-0.177px", display: "flex", gap: "16px" },
  },
  dashboardCardBirthdaySoon: { display: "flex", flexDirection: "column", gap: "16px", width: "359.401px", padding: "25.82px 28.3px 52.6px 28.3px" },
  p16Normal: { color: "#151515", fontSize: "16px", fontWeight: 500, lineHeight: "normal" },
  p16Custom: { color: "#151515", fontSize: "16px", fontWeight: 500, lineHeight: "140%" },
  dashedLine: { border: "none", borderTop: "1px dashed #000", backgroundColor: "transparent", height: "1px" },

  /* ======= POSTS ======= */
  postContainer: {
    display: "flex",
    flexDirection: "column", // mobile/tablet: 1 cột
    gap: 24,
    flexWrap: 'wrap',
  },

  postMain: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    width: "100%",
    maxWidth: "100%",
    flex: "0 0 auto",
    minWidth: 0,
  },

  // Ảnh bám theo bề rộng, giữ tỉ lệ an toàn mọi màn
  mainPostImage: {
    width: "100%",
    borderRadius: "16px",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    aspectRatio: "832 / 399",
    height: "auto",
    paddingTop: "48%", // fallback
  },

  // Title style + clamp 2 dòng
  p18Medium: { fontSize: "20px", fontWeight: 600, lineHeight: "140%", color: "#151515" },
  mainPostTitle: {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "normal",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
    maxWidth: "100%",
  },

  postList: {
    width: "100%",
    flex: "0 0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },

  noticeContainer: { display: "flex", flexDirection: "column", gap: "20px" },

  postImgItem: { width: "110px", height: "90px", borderRadius: "12px" },
  postItem: { display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", flex: 1, minWidth: 0 },
  postItemGroup: {
    display: "flex",
    gap: "16px",
    borderBottom: "1px dashed #E3E3E3",
    paddingBottom: "24px",
    alignItems: "flex-start",
    "&:last-child": { borderBottom: "none" },
  },

  p16Medium: {
    overflow: "hidden",
    color: "#151515",
    textOverflow: "ellipsis",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    fontSize: "16px",
    fontWeight: 500,
    lineHeight: "150%",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
  },

  /* Tabs scroll */
  tabScroll: {
    display: "flex",
    gap: "40px",
    overflowX: "auto",
    overflowY: "hidden",
    whiteSpace: "nowrap",
    width: "100%",
    maxWidth: "800px",
    boxSizing: "border-box",
    WebkitOverflowScrolling: "touch",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    "&::-webkit-scrollbar": { display: "none" },
    "@media (hover: hover) and (pointer: fine)": {
      "&::-webkit-scrollbar": { height: 6, width: 6, display: "block" },
      "&::-webkit-scrollbar-track": { background: "transparent" },
      "&::-webkit-scrollbar-thumb": { background: "#ccc", borderRadius: 4 },
    },
  },

  tabActiveLine: {
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    bottom: 0,
    width: "48px",
    height: "2px",
    background: "#005FAF",
    borderRadius: "2px",
  },
  noticeGroup: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", position: "relative" },
  mainPostImageLink: { cursor: "pointer" },
  postImgItemLink: { cursor: "pointer" },

  birthdayNameWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "2px", // khoảng cách nhỏ giữa tên và code
  },

  birthdayCode: {
    fontSize: "12px",
    fontWeight: 400,
    color: "#97A3B2", // xám nhạt để phân cấp
    lineHeight: "140%",
  },

  /* ======= Breakpoints: Tablet (426–768) ======= */
  "@media ((max-width:768px) and (min-width: 426px))": {
    postList: { width: "auto", gap: "16px" },
    tabScroll: { maxWidth: "200px" },
    workIconItem: { width: "40px", height: "40px" },
    postItemGroup: { paddingBottom: "16px" },

    dashboardCardBirthdayGroup: { width: "100%" },
    titleThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },
    contentThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },

    container: { width: "100%", gap: "40px" },
    dashboardContainer: { width: "100%" },
    noticeContainer: { width: "100%" },
    dashboardCardAdvertiseContainer: { padding: "24px" },
    dashboardCardImage: {
      cursor: "pointer",
      width: "auto",
      height: "374px",
      borderRadius: "24px",
      backgroundSize: "cover",
      backgroundPosition: "center",
      "& > img": { width: "648px", height: "374px", backgroundSize: "cover", backgroundPosition: "center" },
    },
    workGroup: { gap: "24px" },
    workItem: {
      flex: 1,
      height: "139px",
      maxWidth: "200px",
      width: "auto",
      padding: "16px",
      flexDirection: "column-reverse",
      gap: "8px",
    },
    dashboardCardWork: { flexDirection: "column", gap: "24px" },
    dashboardCardWorkGroup: { 
      gap: "24px", 
      width: "100%",
     },
    dashboardCardThanksGroup: { padding: "16px", height: "112px", "& > div": { gap: "16px" } },
    imgCardThanksGroup: { width: "80px", height: "80px" },
    dashboardCardBirthdayCard: { width: "100%" },
    dashboardCardBirthdayCardActive: { width: "100%", "& > div": { width: "100%" } },
    dashboardCardBirthdaySoon: { width: "auto" },
    p18Medium: {
      fontSize: "18px",
      fontWeight: 500,
      lineHeight: "150%",
      color: "#151515",
      overflow: "hidden",
      textOverflow: "ellipsis",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
    },
    advertiseHeaderAdvertiseTitle: { maxWidth: "420px" },
    advertiseTitleText: { fontSize: "20px" },
  },

  /* ======= Breakpoints: Mobile (≤425) ======= */
  "@media (max-width:425px)": {
    postList: { width: "auto", gap: "16px" },
    noticeGroup: { flexDirection: "column", alignItems: "flex-start", gap: "8px" },
    postImgItem: { width: "100%", backgroundPosition: "center" },
    workIconItem: { width: "40px", height: "40px" },
    postItemGroup: { paddingBottom: "16px", flexDirection: "column" },

    dashboardCardBirthdayGroup: { width: "100%" },
    titleThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },
    contentThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },

    container: { width: "100%", gap: "40px" },
    dashboardContainer: { width: "100%" },
    noticeContainer: { width: "100%" },
    dashboardCardAdvertiseContainer: { padding: "24px" },
    dashboardCardImage: {
      width: "auto",
      height: "374px",
      borderRadius: "24px",
      backgroundSize: "cover",
      backgroundPosition: "center",
      "& > img": { width: "648px", height: "374px", backgroundSize: "cover", backgroundPosition: "center" },
    },
    workGroup: { gap: "24px", display: "flex", flexDirection: "column" },
    workItem: {
      flex: 1,
      height: "139px",
      width: "100%",
      padding: "16px",
      flexDirection: "column-reverse",
      gap: "8px",
    },
    dashboardCardWork: { flexDirection: "column", gap: "24px" },
    dashboardCardWorkGroup: { gap: "24px", width: "100%" },
    dashboardCardThanksGroup: { padding: "16px", height: "auto", "& > div": { gap: "16px" } },
    imgCardThanksGroup: { width: "80px", height: "80px" },
    dashboardCardBirthdayCard: { width: "100%" },
    dashboardCardBirthdayCardActive: { width: "100%", "& > div": { width: "100%" } },
    dashboardCardBirthdaySoon: { width: "auto" },
    p18Medium: {
      fontSize: "18px",
      fontWeight: 500,
      lineHeight: "150%",
      color: "#151515",
      overflow: "hidden",
      textOverflow: "ellipsis",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
    },
    advertiseHeaderAdvertiseTitle: { maxWidth: "100%" },
    advertiseTitleText: { fontSize: "20px" },
  },

  /* ======= Breakpoints: Desktop ≥1200 (chia 2 cột 832/416) ======= */
  "@media (min-width: 1200px)": {
    postContainer: { flexDirection: "row", gap: 48 },
    postMain: { width: 832, maxWidth: 832, flex: "0 0 832px", flexShrink: 0 },
    postList: { width: 416, flex: "0 0 410px", flexShrink: 0 },
    mainPostImage: { aspectRatio: "auto", paddingTop: 0, height: "399.192px" },
  },

  /* ======= Existing mid-desktop range (keep for other areas) ======= */
  "@media ((max-width: 1444px) and (min-width: 767px))": {
    postList: { width: "auto", gap: "16px" },
    tabScroll: { maxWidth: "500px" },
    workIconItem: { width: "40px", height: "40px" },
    heading2: { fontSize: "24px" },
    postItemGroup: { paddingBottom: "16px" },

    dashboardCardBirthdayGroup: { width: "100%" },
    titleThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },
    contentThanksGroup: { color: "#151515", fontSize: "16px", fontStyle: "normal", lineHeight: "150%", fontWeight: 400 },

    container: { width: "100%", gap: "40px" },
    dashboardContainer: { width: "100%" },
    noticeContainer: { width: "100%" },
    dashboardCardAdvertiseContainer: { padding: "24px" },
    dashboardCardImage: {
      width: "auto",
      height: "374px",
      borderRadius: "24px",
      backgroundSize: "cover",
      backgroundPosition: "center",
      "& > img": { width: "648px", height: "374px", backgroundSize: "cover", backgroundPosition: "center" },
    },
    workGroup: { gap: "24px" },
    workItem: {
      flex: 1,
      height: "139px",
      width: "auto",
      padding: "16px",
      flexDirection: "column-reverse",
      gap: "8px",
    },
    dashboardCardWork: { flexDirection: "column", gap: "24px" },
    dashboardCardWorkGroup: { gap: "24px", width: "100%" },
    dashboardCardThanksGroup: { padding: "16px", height: "112px", "& > div": { gap: "16px" } },
    imgCardThanksGroup: { width: "80px", height: "80px" },
    dashboardCardBirthdayCard: { width: "100%" },
    dashboardCardBirthdayCardActive: { width: "100%", "& > div": { width: "100%" } },
    dashboardCardBirthdaySoon: { width: "auto" },
    p18Medium: {
      fontSize: "18px",
      fontWeight: 500,
      lineHeight: "150%",
      color: "#151515",
      overflow: "hidden",
      textOverflow: "ellipsis",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
    },
    advertiseHeaderAdvertiseTitle: { maxWidth: "520px" },
    advertiseTitleText: { fontSize: "24px" },
  },
}));