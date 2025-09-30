import TextFieldDefault from '@commons/TextFieldDefault';
import { Box, Checkbox, FormControlLabel } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useSelector } from 'react-redux';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { useTranslation } from 'react-i18next';

const FooterRequest = (props) => {
  const { control, isSaveTemplate, handleSaveTemplate, handleCancelWork, groupButton } = props;
  const classes = useStyles();

  const open = useSelector((state) => state.common.statusMenu);
  const { t } = useTranslation();
  const { isTablet } = useGetWindowSize();

  return (
    <div
      className={classes.footer}
      style={{ paddingLeft: isTablet ? 130 : !open ? 165 : 375 }}
    >
      <div className={classes.checkboxFooter} style={{ marginRight: 8 }}>
        {/* Checkbox + label “Lưu lại làm biểu mẫu” */}
        <FormControlLabel
          className={classes.checkedCustom}
          label={t('luu_lam_bieu_mau')}
          control={
            <Checkbox
              icon={<img src={borderCheckBox} alt="" />}
              checkedIcon={<img src={iconChecked} alt="" />}
              checked={isSaveTemplate}
              onChange={handleSaveTemplate}
            />
          }
          style={{
            marginRight: 12,
            display: 'inline-flex',
            alignItems: 'center',
            color: '#151515',
            fontWeight: 600,
            fontSize: 16,
            lineHeight:'24px'
          }}
        />

        {/* Khi tick mới hiện ô nhập tên biểu mẫu */}
        {isSaveTemplate && (
          <Box className={classes.boxMarginTemplate} style={{ marginTop: 0 }}>
            <TextFieldDefault
              isNoLabel={true}
              placeholder={t('ten_bieu_mau')}
              control={control}
              name="name_clone"
              maxLength={50}
              stylePlaceholder={{
                color: 'black',
                fontStyle: 'italic',
                fontSize: '14px',
                opacity: 1,
              }}
            />
          </Box>
        )}
      </div>

      <Box className={classes.groupButton}>
        <div
          style={{
            display: 'flex',
            gap: !isTablet ? 16 : 4,
            height: 36,
            overflow: 'auto',
            flexWrap: 'wrap',
          }}
        >
          {groupButton ? (
            groupButton
          ) : (
            <>
              <ButtonContainer
                title={t('huy_bo')}
                styleTitle={{
                  color: '#005FAF',
                  fontWeight: 600,
                  fontSize: 16,
                  lineHeight:'24px'
                }}
                style={{
                  background: '#ffffff',
                  color: '#EB5757',
                  width: 'fit-content',
                  minWidth: !isTablet ? 124 : 84,
                }}
                onClick={handleCancelWork}
              />
              <ButtonContainer
                title={t('tao_moi')}
                styleTitle={{
                  color: '#FFF',
                  fontWeight: 600,
                  fontSize: 16,
                  lineHeight:'24px'
                }}
                style={{
                  background: '#005FAF',
                  color: '#343434',
                  width: 'fit-content',
                  minWidth: !isTablet ? 124 : 84,
                  borderRadius: 50
                }}
                type="submit"
              />
            </>
          )}
        </div>
      </Box>
    </div>
  );
};

export default FooterRequest;
