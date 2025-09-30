import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@material-ui/core';
import icons from '@assets/icon';
//
const ImpactComponent = ({ type, password = '', isShowPasswordArea = false }) => {
    const [hidePassword, setHidePassword] = useState(true);
    const { t } = useTranslation();
    const typeImpact = Number(type) || 1;

    const listImpact = {
        1: 'Thường',
        2: 'Quan trọng',
        3: 'Rất quan trọng',
    };

    const listImpactStyle = {
        1: {
            color: '#151515',
        },
        2: {
            color: '#EE6300',
        },
        3: {
            color: '#F31212',
        },
    };

    const onClickEye = () => {
        setHidePassword(!hidePassword);
    };
    return (
        <Box
            style={{
                display: 'flex',
                justifyContent: 'center',
                marginTop: '6px',
                flexDirection: 'column',
            }}
        >
            <Box
                style={{
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center',
                }}
            >
                {type === '3' && <img src={icons.shieldKeyhole} />}
                <Typography style={listImpactStyle[typeImpact]}>
                    {listImpact[typeImpact]}
                </Typography>
            </Box>

            {/* type rất quan trọng */}
            {type === '3' && isShowPasswordArea && (
                <Box
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginTop: '12px',
                        flexDirection: 'column',
                    }}
                >
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            cursor: 'pointer',
                        }}
                        onClick={onClickEye}
                    >
                        <Typography style={{ fontWeight: 400, fontSize: '14x', color: '#64768B' }}>
                            {t('mat_khau_mo_file')}
                        </Typography>
                        <img src={icons.iconEye} />
                    </Box>
                    {hidePassword ? (
                        <Typography>{'*'.repeat(password?.length || 0)}</Typography>
                    ) : (
                        <Typography>{password}</Typography>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default ImpactComponent;
