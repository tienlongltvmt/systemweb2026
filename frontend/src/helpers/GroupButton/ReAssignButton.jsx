import ButtonActions from "@helpers/ButtonAction";
import { Box } from "@material-ui/core";
import React from "react";
import { styles } from "./styles";
export default function ReAssignButton(props) {
  const styleCustom = {
    width: 120,
    paddingTop: 4,
    background: "#007FFF",
    color: "#ffffff",
  };
  const { title, onClick, type, styleProps } = props;

  return (
    <Box>
      <ButtonActions
        onClick={onClick}
        type={type}
        style={{ ...styles.buttonAccept, ...styleCustom, ...styleProps }}
        title={title ? title : "Phân công lại"}
        titleStyles={{ ...styles.titleDialog, ...styleCustom?.title }}
      />
    </Box>
  );
}
