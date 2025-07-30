import ButtonActions from "@helpers/ButtonAction";
import { Box } from "@material-ui/core";
import React from "react";
import { styles } from "./styles";
export default function SearchButton(props) {
  const styleCustom = {
    width: 91,
    background: "#007FFF",
    color: "#ffffff",
    height:36,
    padding:'10px 16px',
    borderRadius: 10,
    title:{
      fontWeight: 500,
      fontSize: 14,
      lineHeight: "20px",
      color:"#343434;"
    }
  };
  const { title, onClick, type, styleProps } = props;

  return (
    <Box>
      <ButtonActions
        onClick={onClick}
        type={type}
        style={{ ...styles.buttonAccept, ...styleCustom, ...styleProps }}
        title={title ? title : "Tìm kiếm"}
        titleStyles={{ ...styles.titleDialog, ...styleCustom?.title }}
      />
    </Box>
  );
}
