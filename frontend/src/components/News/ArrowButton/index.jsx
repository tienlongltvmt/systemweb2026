import React from 'react';
import './index.scss';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
const ArrowButton = ({ handleClick }) => {
    return (
        <div className="arrow-container animated fadeInDown" onClick={()=>handleClick()}>
            <div className="arrow-2">
                <ArrowUpwardIcon />
            </div>
            <div className="arrow-1 animated hinge infinite zoomIn"></div>
        </div>
    );
};
export default ArrowButton;
