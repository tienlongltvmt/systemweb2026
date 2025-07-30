import { icons } from '@assets';
import { Button } from '@material-ui/core';
import React from 'react';

const styleButtonDelte = {
    background: '#CC3D3D',
    fontSize: '14px',
    lineHeight: '17px',
    fontFamily: 'Helvetica Neue',
    color: '#FFFFFF',
    width: 82,
    height: 36,
    padding: 10,
    display: 'flex',
    justifyContent: 'center',
    alignsItem: 'center',
    border: 'none',
    outline: 'none',
    borderRadius: '4px',
    gap: '8px',
};
const DeleteButton = ({ handleClick }) => {
    return <Button style={styleButtonDelte} onClick={handleClick}>
        <img src={icons.iconTrash} alt='Delete' />
        Xóa
    </Button>;
};

export default DeleteButton;