import React from 'react';
import './index.scss';
import clsx from 'clsx';

const Divider = ({ appendStyle, style }) => {
    return <hr className={clsx('divider', appendStyle)} style={style} />;
};

export default Divider;
