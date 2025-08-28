import React from 'react';
import './index.scss';

const Popup = ({ children, style }) => {
    return (
        <div className='common-popup' style={style}>
            {children}
        </div>
    );
};

export default Popup;
