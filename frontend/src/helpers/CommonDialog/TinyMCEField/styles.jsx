import { makeStyles } from "@material-ui/styles";
import { colors } from "@constants/colors";

export default makeStyles(() => ({
  formContainer: {
    width: "100%",
    backgroundColor: "transparent",
    position: "relative",
  },

  editorShell: {
    position: "relative",
    borderRadius: 16,
    overflow: "visible",
    zIndex: 1,
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      border: `1px solid ${colors.borderGray}`,
      borderRadius: 16,
      pointerEvents: "none",
      zIndex: 10,
    },

    // SunEditor main wrapper
    "& .sun-editor": {
      border: "none !important",
      boxShadow: "none !important",
      width: "100%",
      maxWidth: "100%",
      background: "transparent",
      fontSize: 14,
      color: "#151515",
    },

    // Toolbar
    "& .se-toolbar": {
      border: "none !important",
      background: "#f7f7f7",
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      zIndex: 2,
      fontSize: 14,
    },
    // Disable toolbar buttons when toolbar is disabled
    "&.toolbar-disabled .se-toolbar": {
      pointerEvents: "none",
      opacity: 0.5,
      "& button, & .se-btn": {
        cursor: "not-allowed",
        pointerEvents: "none",
      },
    },
    // Hide toolbar when hideToolbar prop is true
    "&.toolbar-hidden .se-toolbar": {
      display: "none !important",
    },

    // Content area
    "& .se-wrapper": {
      border: "none !important",
      // minHeight: 300,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      background: colors.white,
      zIndex: 1,
      fontSize: 14,
      color: "#151515",
      overflow: "auto !important",
      maxWidth: "100%",
      // SunEditor uses .se-wrapper-inner for the editable area
      "& .se-wrapper-inner": {
        fontSize: 14,
        color: "#151515",
        maxWidth: "100%",
        whiteSpace: "pre-wrap !important",
        wordWrap: "break-word !important",
        wordBreak: "break-word !important",
        overflowWrap: "break-word !important",
        "& *": {
          maxWidth: "100%",
          whiteSpace: "pre-wrap !important",
          wordBreak: "break-word !important",
          overflowWrap: "break-word !important",
        },
        "& p, & div": {
          maxWidth: "100%",
          whiteSpace: "pre-wrap !important",
          wordBreak: "break-word !important",
          overflowWrap: "break-word !important",
          margin: "0",
          padding: "0",
        },
        "& br": {
          display: "block !important",
          margin: "0 !important",
          padding: "0 !important",
        },
        // Support for lists - preserve Word bullet styles
        "& ul, & ol": {
          marginLeft: "20px",
          paddingLeft: "20px",
        },
        "& li": {
          whiteSpace: "normal !important",
          marginBottom: "10px", // Increased spacing to match expected output
          lineHeight: "1.6",     // Improve readability
        },
      },
      "&[contenteditable='true']": {
        fontSize: 14,
        color: "#151515",
        maxWidth: "100%",
        wordBreak: "break-word !important",
        overflowWrap: "break-word !important",
      },
    },

    "& .se-resizing-bar": {
      border: "none !important",
      background: "#fafafa",
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      paddingRight: 12,
      minHeight: 24,
      gap: 8,
      zIndex: 1,
    },

    // Code view (HTML source editor)
    "& .se-wrapper-code": {
      background: "#1e1e1e !important",
      color: "#d4d4d4 !important",
      fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace !important",
      fontSize: "13px !important",
      padding: "16px !important",
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      border: "none !important",
      outline: "none !important",
      resize: "none !important",
      whiteSpace: "pre-wrap !important",
      wordBreak: "break-word !important",
      lineHeight: "1.5 !important",
    },

    // Dropdowns, popups, etc.
    "& .se-list-layer, & .se-submenu, & .se-list-default": {
      position: "absolute !important",
      zIndex: 99999,
      background: "#fff",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      maxHeight: "60vh",
      overflow: "auto",
    },
    // Align dropdown xổ lên trên
    "& .se-resizing-align-list": {
      transform: "translateY(-100%) !important",
    },
    '& .se-dialog-content.se-dialog-image': {
      marginTop: '120px !important'
    }
  },

  editorShellError: {
    "& $editorShell::after": { borderColor: "red !important" },
  },

  editorShellHighlight: {
    "& $editorShell::after": { borderColor: "#007aff !important" },
  },

  textErrorForm: {
    color: colors.redC1,
    fontSize: 12,
    marginTop: 8
  },

  titleField: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    justifyContent: "space-between",
    fontWeight: 400,
    color: colors.systemBlack,
  },

  titleVertical: {
    fontWeight: 500,
    fontSize: 14,
    lineHeight: "150%",
    color: colors.systemBlack,
    marginBottom: 8,
  },
}));

