import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import useStyles from './styles';
import GroupButton from '@helpers/GroupButton';

const Footer = (props) => {
    const { ButtonOutLine, ButtonAccept } = GroupButton;
    const { } = props
    const classes = useStyles();
    const history = useHistory();
    return (
        <div className={classes.footer}>
            <Box className={classes.groupButton}>
                <ButtonOutLine
                    title="Hủy"
                    styleCustom={styleCustomOutlineNoId}
                    onClick={()=>history.push(PATH_ROUTE.configurationAttribute)}
                />
                <ButtonAccept
                    title={'Lưu'}
                    styleCustom={styleCustomSaveAndSend}
                    type='submit'
                />
            </Box>
        </div>
    );
};

export default Footer;

const styleCustomOutlineNoId = {
    button: {
        border: 'none',
        outline: 'none',
        width: 'auto',
        minWidth: 'auto',
        height: 36,
        marginLeft: 0,
    },
    title: {
        color: '#005FAF',
        fontWeight: 600,
        fontSize: 14,
        lineHeight: '24px',
    },
};

const styleCustomSaveAndSend = {
    button: {
        padding: '8px 28px 8px 28px !important',
        border: '1px solid #005FAF',
        outline: 'none',
        maxWidth: 124,
        height: 36,
        marginLeft: 0,
        background: '#005FAF',
        borderRadius: '50px',
    },
    title: {
        color: '#FFF;',
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '24px',
    },
};