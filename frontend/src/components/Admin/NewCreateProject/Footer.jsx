// van dao created 31/03/2022
import React from 'react';
import { Box, Button } from '@material-ui/core';
import { useHistory } from 'react-router';
import useStyles from './styles';
import GroupButton from '@helpers/GroupButton';
import { PATH_ROUTE } from '@constants/pathRoute';

const Footer = ({id ,isDisabled, handleSetDataDetail, setIsDisabled, detailCommon , setValue, handleStartProject, setOpen,getDataDetail }) => {
  const classes = useStyles();
  const history = useHistory();
  const { ButtonOutLine, ButtonAccept, ButtonReject } = GroupButton;

  const checkRenderStyle = (key) => {
    switch (key) {
      case 'small':
        return styles.btnSmall;
      default:
        return styles.btnLarge;
    }
  };
  
  const handleActionNewButton = (key) => {
    if (key === 'action_edit') {
      return setIsDisabled(!isDisabled)
    }
    if (key === 'action_doing'){
      return handleStartProject(id)
    }
    if(!listContine.includes(key)){
      setValue('continue',true)
    }else{
      setValue('continue',false)
    }
    setValue('typePopup',key)
    setOpen(true)
  };

  const handleCancel = (type) => {
    if(type === 'cancelEdit') {
      getDataDetail(id)
      setIsDisabled(!isDisabled)
      return 
    }
    return history.push(PATH_ROUTE.listProject)
  };

  return (
    <div className={classes.footer}>
      <Box className={classes.groupButton}>
        {!id && (
          <>
            <ButtonOutLine
              title="Hủy bỏ"
              styleCustom={styleCustomOutline}
              onClick={() => handleCancel('')}
            />
            <ButtonAccept
              title={'Lưu bản thảo'}
              styleCustom={styleCustomValidation}
              type="submit"
              onClick={() => setValue('start',false)}
            />
            <ButtonAccept
              title={'Bắt đầu thực hiện'}
              styleCustom={styleCustom}
              type="submit"
              onClick={() => setValue('start',true)}
            />
          </>
        )}
        {id && isDisabled && (
          <>
            <ButtonOutLine
              title="Hủy bỏ"
              styleCustom={styleCustomOutline}
              onClick={() => handleCancel('cancelEdit')}
            />
            <ButtonAccept
              title={'Lưu'}
              styleCustom={styleCustom}
              type="submit"
            />
          </>
        )}
        {id && !isDisabled && (
          <Box
            className={classes.divBtn}
            style={{
              display: detailCommon?.VIEW?.buttons?.length > 0 ? '' : 'none',
            }}
          >
            {Array.isArray(detailCommon?.VIEW?.buttons) &&
              detailCommon?.VIEW?.buttons.map((item, index) => {
                const styleButtonApi = {
                  color: item?.light_mode?.label_color,
                  backgroundColor: item?.light_mode?.bg_color,
                  border:
                    item?.light_mode?.border_color &&
                    item?.light_mode?.border_color !== ''
                      ? `1px solid ${item?.light_mode?.border_color}`
                      : '',
                };
                return (
                  <ButtonCustom
                    titleButton={item?.name}
                    isDisable={false}
                    style={{
                      ...checkRenderStyle(item.key),
                      ...styleButtonApi,
                    }}
                    onClick={() => handleActionNewButton(item.key)}
                  />
                );
              })}
          </Box>
        )}
      </Box>
    </div>
  );
};

export default Footer;

const styleCustomOutline = {
  button: {
    paddingRight: 4,
    border: '1px solid #EB5757',
    with: 132,
  },
  title: {
    color: '#EB5757',
  },
};
const styleCustom = {
  button: {
    background: 'rgb(255, 194, 14)',
    with: 138,
  },
  title: {
    color: '#ffffff',
  },
};
const styleCustomValidation = {
  button: {
    paddingRight: 4,
    border: '1px solid #2F80ED',
    background: 'white',
    width: 138,
  },
  title: {
    color: '#2F80ED',
  },
};

const ButtonCustom = (props) => {
  const { titleButton, style, onClick, isDisable } = props;

  return (
    <Button disabled={isDisable} onClick={onClick} style={style}>
      {titleButton}
    </Button>
  );
};

const styleButton = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '10px 16px',
  fontStyle: 'normal',
  fontWeight: 'normal',
  fontSize: 14,
  lineHeight: '16px',
  minWidth: 70,
  height: 40,
  borderRadius: 4,
};

const styles = {
  btnSmall: {
    ...styleButton,
    width: 120,
  },
  btnLarge: {
    ...styleButton,
    width: 162,
  },
};

const listContine = ['action_continue_doing','action_hold_to_doing'];
