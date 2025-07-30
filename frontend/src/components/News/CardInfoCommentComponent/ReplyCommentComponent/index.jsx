import React from "react";
import icons from "@assets/icon";

const ReplyComponent = (props) => {
    const { onClick, text = '' } = props;
    return (
        <div className="info-reply" onClick={onClick}>
            <img src={icons.reply} alt="" />
            {text}
        </div>
    );
};

export default ReplyComponent