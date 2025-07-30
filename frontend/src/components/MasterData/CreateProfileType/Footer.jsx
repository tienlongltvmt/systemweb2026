import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import useStyles from './styles';

const Footer = (props) => {
    const { id, isEdit, setIsEdit, getDataDetail } = props
    const classes = useStyles();
    const history = useHistory();

    const handleCancel = () => {
        if(!id) {
            history.push(PATH_ROUTE.listProfileType);
            return
        }
        getDataDetail(id)
    }
    return (
        <div className={classes.footer}>
            <Box className={classes.groupButton}>      
                {id && !isEdit ?
                <ButtonOutLine title="Chỉnh sửa" style={styleCustomOutline} onClick={()=>setIsEdit(true)}/> :
                <>
                <ButtonOutLine title="Hủy" style={styleCustomOutline} onClick={() => handleCancel()}/>
                <ButtonContainer title={'Lưu'} style={styleCustom.button} type="submit" />
                </>
                }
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
