import { makeStyles } from "@material-ui/core/styles";
import { colors } from "@constants/colors";

export default makeStyles((theme) => ({
  root: {
    padding: "0px 20px",
  },
  containerBox: {
    width: "100%",
  },
  boxFirst: {
    backgroundColor: "#F5F5F5",
    borderRadius: 5,
  },
  listBoxFirst: {
    // padding: '20px 20px'
  },
  boxSecond: {
    // marginTop: 17
  },
  boxMargin: {
    padding: "4px 4px",
    marginBottom: 10,
  },
  fieldsetCustom: {
    border: "1px solid #CCCCCC",
    borderRadius: 20,
    height: 46,
  },
  titleLegend: {
    fontSize: 10,
    fontWeight: 400,
    color: "#999999",
  },
  boxAttachment: {
    float: "right",
    border: "1px solid #CCCCCC",
    borderRadius: 20,
    marginTop: -12,
    marginRight: -12,
    height: 40,
    width: 108,
    backgroundColor: "#FFF3CF",
  },
  titleChooseFile: {
    textAlign: "center",
    padding: "10px 0px",
    fontWeight: 400,
    fontSize: 14,
  },
  boxFile: {
    cursor: "pointer",
    marginRight: 20,
  },
  groupFile: {
    display: "flex",
    marginBottom: 10,
  },
  nameFile: {
    fontSize: 12,
    fontWeight: 500,
    color: "#75A7FB",
  },
  iconClose: {
    marginLeft: 20,
  },
  checkedCustom: {
    "& .MuiTypography-body1": {
      fontSize: 14,
      fontWeight: 400,
      color: "#000000",
    },
  },
  contentInput: {
    width: "100%",
    marginTop: -10,
  },
  boxPadding: {
    padding: "0px 10px",
  },
  fieldsetCustomDisable: {
    border: "1px solid #CCCCCC",
    borderRadius: 20,
    height: 46,
    marginTop: -7,
    backgroundColor: "#F5F5F5",
  },
  fieldsetCustomInArray: {
    border: "1px solid #CCCCCC",
    borderRadius: 20,
    height: 46,
    marginTop: -7,
    backgroundColor: "#ffffff",
  },
  groupDelete: {
    float: "right",
    display: "flex",
    width: 42,
    height: 42,
    backgroundColor: "#F5F5F5",
    borderRadius: "0px 0px 4px 4px",
  },
  groupPlus: {
    float: "left",
    display: "flex",
    width: 42,
    height: 42,
    backgroundColor: "#F5F5F5",
    borderRadius: "0px 0px 4px 4px",
  },
  iconMinus: {
    textAlign: "center",
    padding: "10px 11px 21px 11px",
  },
  buttonLeft: {
    backgroundColor: "#999999",
    borderRadius: 5,
    width: 165,
    cursor: "pointer",
  },
  buttonRight: {
    backgroundColor: "#007FFF",
    borderRadius: 5,
    width: 165,
    marginLeft: 15,
  },
  titleButton: {
    textAlign: "center",
    padding: "10px 0px",
    color: "#FFFFFF",
    fontWeight: 500,
    fontSize: 14,
  },
  "@media (max-width: 1280px)": {
    containerBox: {
      width: "85%",
    },
  },
  "@media (max-width: 1115px)": {
    containerBox: {
      width: "90%",
    },
  },
  boxIcon: {
    width: "83%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    border: "1px dashed rgba(25, 118, 210, 0.5)",
    borderRadius: "5px",
    cursor: "pointer",
    transition:
      " background-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, border-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
    color: "rgb(25, 118, 210)",
  },
}));
