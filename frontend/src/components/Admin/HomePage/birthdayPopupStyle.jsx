import { makeStyles } from "@material-ui/core/styles";

export default makeStyles(() => ({
  popupContainer: {
    fontFamily: "Inter, sans-serif",
    display: "flex",
    maxWidth: "665px",
    flexDirection: "column",
    alignItems: "flex-start",
    borderRadius: "20px",
    background: "#FFF",
    boxShadow: "0 12px 60px 0 rgba(0, 0, 0, 0.10)",
    maxHeight: "714px"
  },

  closeBtn: {
    width: "30px",
    height: "30px",
    cursor: "pointer",
  },

  heading3: {
    color: "#151515",
    fontSize: "24px",
    fontWeight: 600,
    lineHeight: "120%",
  },

  p14Medium: {
    color: "#005FAF",
    textAlign: "right",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: "150%",
  },

  header: {
    display: "flex",
    padding: "24px 24px 16px 24px",
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
  },

  contentContainer: {
    boxSizing: "border-box",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    padding: "16px 40px 24px 24px",

    // ✅ thêm scroll
    maxHeight: "650px",
    overflowY: "auto",

    "&::-webkit-scrollbar": {
      width: "6px",
    },
    "&::-webkit-scrollbar-thumb": {
      background: "#ccc",
      borderRadius: "4px",
    },
  },

  content: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    alignSelf: "stretch",
  },

  birthdayItem: {
    display: "flex",
    padding: "16px",
    alignItems: "center",
    gap: "16px",
    borderRadius: "16px",
    background: "#F6F6F6",
  },

  imgIcon: {
    width: "60px",
    height: "60px",
    "& img": {
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      objectFit: "cover",
    },
  },

  infoContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },

  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  userName: {
    fontWeight: 500,
    fontSize: "16px",
    color: "#151515",
    lineHeight: "normal",
  },

  button: {
    boxSizing: "border-box",
    display: "flex",
    height: "40px",
    padding: "8px 28px",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    borderRadius: "50px",
    border: "1px solid #005FAF",
    cursor: "pointer",
    whiteSpace: "nowrap",
    color: "#005FAF",
    background: "#fff",
    fontSize: "14px",
    fontWeight: 500,

    "&:hover": {
      background: "#E6F4FF",
    },
  },

  // ✅ thêm style cho nút "Xem thêm"
  loadMoreBtn: {
    marginTop: "8px",
    textAlign: "center",
    color: "#005FAF",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
  },

  loadingText: {
    textAlign: "center",
    color: "#777",
    fontSize: "14px",
    padding: "8px 0",
  },
}));
