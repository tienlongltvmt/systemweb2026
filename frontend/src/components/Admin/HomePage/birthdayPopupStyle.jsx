import { makeStyles } from "@material-ui/core/styles";

export default makeStyles((theme) => ({
  /* ==== POPUP ==== */
  popupContainer: {
    fontFamily: "Inter, sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    width: "min(850px, calc(100vw - 48px))", // 802 + 24 + 24
    borderRadius: 20,
    background: "#FFF",
    boxShadow: "0 12px 60px rgba(0,0,0,0.10)",
    overflow: "hidden",
    maxHeight: "calc(100vh - 48px)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 24px 16px 24px",
    flex: "0 0 auto",
    position: "sticky",
    top: 0,
    zIndex: 2,
    background: "#FFF",
  },

  closeBtn: { width: 30, height: 30, cursor: "pointer" },

  heading3: {
    color: "#151515",
    fontSize: 24,
    fontWeight: 600,
    lineHeight: "120%",
  },

  /* ==== CONTENT WRAP (scroll ở đây) ==== */
  contentContainer: {
    boxSizing: "border-box",
    padding: "16px 24px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 24,

    flex: "1 1 auto",
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
    overscrollBehavior: "contain",

    /* Ẩn scrollbar trên thiết bị cảm ứng */
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    "&::-webkit-scrollbar": { display: "none" },

    /* Hiện scrollbar mảnh trên desktop */
    "@media (hover: hover) and (pointer: fine)": {
      "&::-webkit-scrollbar": { width: 6 },
      "&::-webkit-scrollbar-thumb": { background: "#ccc", borderRadius: 4 },
      "&::-webkit-scrollbar-track": { background: "transparent" },
    },
  },

  /* Lưới nội dung – KHÔNG giới hạn chiều cao để không mất scroll */
  content: {
    width: "100%",
    maxWidth: 802,
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 24,
    alignSelf: "center",
    [theme.breakpoints.down("sm")]: {
      gridTemplateColumns: "1fr",
      gap: 12,
    },
  },

  /* ==== ITEM ==== */
  birthdayItem: {
    display: "flex",
    padding: 16,
    alignItems: "center",
    gap: 16,
    borderRadius: 16,
    background: "#F6F6F6",
  },

  imgIcon: {
    width: 60,
    height: 60,
    flexShrink: 0,
    "& img": {
      width: 60,
      height: 60,
      borderRadius: "50%",
      objectFit: "cover",
    },
  },

  infoContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    gap: 12,
  },

  userName: {
    fontWeight: 500,
    fontSize: 16,
    color: "#151515",
    lineHeight: "normal",
  },

  button: {
    boxSizing: "border-box",
    display: "flex",
    height: 40,
    padding: "8px 20px",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 50,
    border: "1px solid #005FAF",
    cursor: "pointer",
    whiteSpace: "nowrap",
    color: "#005FAF",
    background: "#fff",
    fontSize: 14,
    fontWeight: 500,
    "&:hover": { background: "#E6F4FF" },
  },

  /* Nút “Xem thêm” — dạng thường (an toàn, không che nội dung) */
  loadMoreBtn: {
    marginTop: 8,
    alignSelf: "center",
    textAlign: "center",
    color: "#005FAF",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    background: "transparent",
  },

  loadingText: {
    textAlign: "center",
    color: "#777",
    fontSize: 14,
    padding: "8px 0",
  },
}));
