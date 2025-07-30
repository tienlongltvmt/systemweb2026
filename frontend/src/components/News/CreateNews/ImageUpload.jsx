import { makeStyles } from '@material-ui/core/styles';
import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import { TextFieldDefault } from '@helpers/';
import { Box, FormHelperText, Typography } from '@material-ui/core';
import { fileToBase64 } from '@commons/utils';
import { useParams } from 'react-router';
import { colors } from '@constants/colors';
import * as _ from 'lodash';
import { useTranslation } from 'react-i18next';
const style = makeStyles((theme) => ({
    button: {
        width: '120px',
        height: '36px',
        padding: '0px',
        borderRadius: '5px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        background: 'rgb(255, 194, 14)',
        color: 'rgb(255, 255, 255) !important',
        textTransform: 'none !important',
        fontFamily: 'Noto Sans,sans-serif',
        fontWeight: '300 !important',
    },
    label: {
        borderRadius: '5px',
        paddingTop: '2px',
        backgroundColor: '#007FFF',
    },
    required: {
        color: colors.pink,
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 0,
    },
}));
export const ImageUpload = (props) => {
    const { control, title, setValue, avatar = '', disabled, errors, clearErrors } = props;
    const [selectedFile, setSelectedFile] = useState();
    const [preview, setPreview] = useState();
    const classes = style();
    const { id } = useParams();
    const { t } = useTranslation();
    // create a preview as a side effect, whenever selected file is changed
    useEffect(() => {
        if (!selectedFile) {
            setPreview(undefined);
            return;
        }

        const objectUrl = URL.createObjectURL(selectedFile);
        setPreview(objectUrl);
        // free memory when ever this component is unmounted
        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedFile]);

    const onSelectFile = async (e) => {
        if (!e.target.files || e.target.files.length === 0) {
            setSelectedFile(undefined);
            return;
        }

        // I've kept this example simple by using the first image instead of multiple
        setSelectedFile(e.target.files[0]);

        const data = await fileToBase64(e.target.files[0]);

        setValue('avatar', data.split(',')[1]);
        clearErrors && clearErrors('avatar');
    };

    useEffect(() => {
        if (avatar) {
            setPreview(avatar);
        }
    }, [avatar, disabled]);
    const acceptImage =
        'image/apng ,image/avif,image/gif,image/jpeg,image/png,image/webp,image/bmp,image/x-icon,image/tiff';
    return (
        <>
            <div>
                <Box display='flex' style={{ justifyContent: 'space-between' }}>
                    <div style={styleDivTitle}>
                        <Typography className={classes.titleVertical}>{title}</Typography>
                        <Typography className={classes.required}> &nbsp;*</Typography>
                    </div>
                </Box>
                {!disabled && (
                    <>
                        <input
                            style={{ display: 'none' }}
                            accept={acceptImage}
                            type='file'
                            onChange={onSelectFile}
                            id='icon-button-photo'
                        />
                        <div style={{ display: 'flex' }}>
                            <label htmlFor='icon-button-photo' className={classes.label}>
                                <Button
                                    variant='raised'
                                    component='span'
                                    className={classes.button}
                                >
                                    {t('tai_anh')}
                                </Button>
                            </label>
                            <TextFieldDefault
                                noBorder
                                isNoLabel={true}
                                control={control}
                                placeholder={t('kich_thuoc_de_xuat')}
                                name='size_id'
                                readOnly={true}
                            />
                        </div>
                    </>
                )}

                {selectedFile || (avatar && id) ? (
                    <img
                        style={{
                            marginTop: '13px',
                            width: '300px',
                            height: '200px',
                            display: 'block',
                            borderRadius: 8,
                            objectFit: 'cover',
                        }}
                        src={preview}
                    />
                ) : null}
            </div>
            <FormHelperText className={classes.textErrorForm}>
                {_.get(errors, 'avatar', false) && _.get(errors, 'avatar', false).message}
            </FormHelperText>
        </>
    );
};

export default ImageUpload;

const styleDivTitle = { display: 'flex', alignItems: 'center' };
