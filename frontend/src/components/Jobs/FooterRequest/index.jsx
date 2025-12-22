import TextFieldDefault from '@commons/TextFieldDefault';
import { Box, FormControlLabel } from '@material-ui/core';
import Checkbox from '@newCommon/Checkbox';
import React from 'react';
import useStyles from './styles';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

const FooterRequest = (props) => {
  const { control, isSaveTemplate, handleSaveTemplate, handleCancelWork, groupButton, isCreateFrequence } = props;
  const classes = useStyles();

  const open = useSelector((state) => state.common.statusMenu);
  const { t } = useTranslation();

  return (
    <div
      className={classes.footer}
    >
      <div className={classes.checkboxFooter} style={{ marginRight: 8 }}>
        {/* Checkbox + label “Lưu lại làm biểu mẫu” */}
        <FormControlLabel
          className={classes.checkedCustom}
          label={t('luu_lam_bieu_mau')}
          control={
            <Checkbox
              checked={isSaveTemplate && !isCreateFrequence}
              onChange={handleSaveTemplate}
              disabled={isCreateFrequence}
            />
          }
          style={{
            marginRight: 12,
            display: 'inline-flex',
            alignItems: 'center',
            color: '#151515',
            fontWeight: 600,
            fontSize: 16,
            lineHeight:'24px',
            opacity: isCreateFrequence ? 0.5 : 1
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
                color: '#7C8694',
                fontSize: '16px',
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
            gap: 16,
            flexWrap: 'wrap',
            alignItems: 'center',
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
                  padding: '12px 0',
                  justifyContent: 'center',
                  minWidth: 'auto',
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
                  height: 'auto',
                  minWidth: 162,
                  padding: '12px 0',
                  justifyContent: 'center',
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
