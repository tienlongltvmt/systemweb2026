import { makeStyles } from "@material-ui/core/styles";

export default makeStyles((theme) => ({
  /* ==== POPUP WRAPPER: KÍCH THƯỚC CỐ ĐỊNH, CONTENT CUỘN BÊN TRONG ==== */
  popupContainer: {
    fontFamily: "Inter, sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",

    width: "min(900px, calc(100% - 48px))",
    margin: "0 auto",
    borderRadius: 20,
    background: "#FFF",
    boxShadow: "0 12px 60px rgba(0,0,0,0.10)",
    overflow: "hidden",

    // 👉 Cố định chiều cao đủ nhỏ để 10 item cũng tràn (có scroll ngay)
    height: "clamp(520px, 72dvh, 640px)",
    maxHeight: "calc(100dvh - 48px)",
    minHeight: 0,
  },

  /* ==== HEADER ==== */
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 24px 12px 24px",
    flex: "0 0 auto",
    position: "sticky",
    top: 0,
    zIndex: 2,
    background: "#FFF",
  },
  closeBtn: { width: 30, height: 30, cursor: "pointer" },
  heading3: { color: "#151515", fontSize: 24, fontWeight: 700, lineHeight: "120%" },

  /* ==== SCROLL AREA (chiếm phần còn lại, luôn cuộn khi tràn) ==== */
  contentContainer: {
    boxSizing: "border-box",
    padding: "8px 24px 12px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 20,

    flex: "1 1 0",
    minHeight: 0,                 // quan trọng để cho phép overflow
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
    overscrollBehavior: "contain",
    scrollbarGutter: "stable both-edges",
    touchAction: "pan-y",

    "@media (hover: hover) and (pointer: fine)": {
      scrollbarWidth: "thin",
      "&::-webkit-scrollbar": { width: 8 },
      "&::-webkit-scrollbar-thumb": { background: "rgba(0,0,0,.28)", borderRadius: 8 },
      "&::-webkit-scrollbar-track": { background: "transparent" },
    },
  },

  /* ==== GRID ==== */
  content: {
    width: "100%",
    maxWidth: 820,
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 20,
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
    width: 56,
    height: 56,
    flexShrink: 0,
    "& img": {
      width: 56,
      height: 56,
      borderRadius: "50%",
      objectFit: "cover",
      background: "#EAEAEA",
    },
  },

  infoContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    gap: 16,
    minWidth: 0,
  },
  infoStack: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 },

  userName: {
    fontWeight: 600,
    fontSize: 16,
    color: "#151515",
    lineHeight: 1.25,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  metaLine: {
    fontSize: 12,
    color: "#97A3B2",
    lineHeight: 1.4,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  button: {
    boxSizing: "border-box",
    display: "inline-flex",
    height: 40,
    padding: "8px 20px",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    border: "1px solid #005FAF",
    color: "#005FAF",
    background: "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    transition: "background .15s ease",
    "&:hover": { background: "#E6F2FF" },
  },

  loadingText: { textAlign: "center", color: "#777", fontSize: 14 },
}));
