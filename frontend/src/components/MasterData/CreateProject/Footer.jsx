import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import React from 'react';
import { useHistory, useParams } from 'react-router';
import useStyles from './styles';

const Footer = (props) => {
    const { isDisable, getDataDetail, setIsDisable } = props;
    const classes = useStyles();
    const history = useHistory();
    const { id } = useParams();
    const handleCancel = () => {
        if (id) {
            return getDataDetail(id);
        }
        history.push(PATH_ROUTE.listProject);
    };
    return (
        <div className={classes.footer}>
            <Box className={classes.groupButton}>
                {(!id || (id && !isDisable)) && <ButtonOutLine title="Hủy" style={styleCustomOutline} onClick={() => handleCancel()} />}
                {id && isDisable && (
                    <ButtonContainer title={'Chỉnh sửa'} style={styleCustom.button} type="button" onClick={() => setIsDisable(false)} />
                )}
                {(!id || (id && !isDisable)) && <ButtonContainer title={'Lưu'} style={styleCustom.button} type="submit" />}
            </Box>
        </div>
    );
};

export default Footer;

const styleCustom = {
    button: {
        width: 120,
        background: 'rgb(255, 194, 14)',
        height: 36,
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomOutline = {
    padding: '10px 16px !important',
    border: '1px solid #EB5757',
    width: 120,
    height: 36,
    marginLeft: 0,
    color: '#EB5757',
};
