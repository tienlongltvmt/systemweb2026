import { makeStyles } from '@material-ui/core/styles';
import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import { TextFieldDefault } from '@helpers/';
import { Box, FormHelperText, Typography, IconButton, LinearProgress } from '@material-ui/core';
import { fileToBase64 } from '@commons/utils';
import { useParams } from 'react-router';
import { colors } from '@constants/colors';
import * as _ from 'lodash';
import { useTranslation } from 'react-i18next';
import DeleteIcon from '@material-ui/icons/Delete';
import CloseIcon from '@material-ui/icons/Close';
import icons from '@assets/icon';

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
        color: colors.redC1,
        fontSize: 12,
        marginTop: 0,
        lineHeight: '150%',
        fontWeight: 500,
    },
    imageContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginTop: '13px',
    },
    imageItem: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#fff',
        gap: '12px',
    },
    thumbnail: {
        width: '48px',
        height: '48px',
        borderRadius: '6px',
        objectFit: 'cover',
        flexShrink: 0,
    },
    imageInfo: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    fileName: {
        color: '#333#1C2D44',
        margin: 0,
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '150%',
        letterSpacing: 0,
    },
    progressContainer: {
        width: '100%',
    },
    progressBar: {
        height: '4px',
        borderRadius: '3px',
        backgroundColor: '#e0e0e0',
        '& .MuiLinearProgress-bar': {
            backgroundColor: '#1976d2',
        },
    },
    closeButton: {
        padding: '4px',
        color: '#666',
        width: 16,
        height: 16,
        '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
        },
    },
    uploadArea: {
        width: '100%',
        backgroundColor: colors.brandThirdC100,
        border: `1px solid ${colors.otherBorderC1}`,
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        padding: '40px 0',
        cursor: 'pointer',
        '&:hover': {
            backgroundColor: colors.brandThirdC200,
        },
    },
    labelText: {
        display: 'flex',
        gap: 4,
        marginBottom: 6,
    },
    labelText1: {
        fontSize: 16,
        fontWeight: 600,
        lineHeight: '150%',
        letterSpacing: 0,
        textAlign: 'center',
        color: colors.systemBlack,
    },
    labelText2: {
        fontSize: 16,
        fontWeight: 600,
        lineHeight: '150%',
        letterSpacing: 0,
        textAlign: 'center',
        color: colors.brandSecondC1000,
    },
    labelInfoImg: {
        display: 'flex',
        gap: 4,
    },
    labelTypeImg: {
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '150%',
        letterSpacing: 0,
        color: colors.brandMainC600,
        paddingRight: 14,
        borderRight: '1px solid #E3E3E3',
        marginRight: 14,
    },
    labelCapaImg: {
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '150%',
        letterSpacing: 0,
        color: colors.brandMainC600,
    },
    uploadAreaDragging: {
        backgroundColor: colors.brandThirdC200,
        border: `1px dashed ${colors.brandSecondC1000}`,
    },
    imageContainerIsView: {
        display: 'flex',
        gap: 20,
        flexWrap: 'wrap',
        width: '100%',
    },
    imageItemIsView: {
        width: 'calc(50% - 10px)',
        height: 'auto',
    },
    thumbnailIsView: {
        width: '100%',
        height: 'auto',
        objectFit: 'cover',
        borderRadius: 12,
    },
}));

export const ImageUpload = (props) => {
    const {
        control,
        title,
        setValue,
        getValues,
        avatar = '',
        slideshow = [],
        disabled,
        errors,
        clearErrors,
        setError,
    } = props;
    const [selectedFile, setSelectedFile] = useState();
    const [preview, setPreview] = useState();
    const [allImages, setAllImages] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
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

    // Chỉ cho phép PNG và JPG
    const acceptImage = 'image/png,image/jpeg';

    // Validate file type khi chọn file
    const isValidImageType = (file) => {
        return (
            file &&
            (file.type === 'image/png' ||
                file.type === 'image/jpeg' ||
                file.name.match(/\.(jpg|jpeg|png)$/i))
        );
    };

    const processFiles = async (files) => {
        if (!files || files.length === 0) return;

        const MAX_IMAGE_SIZE = 100 * 1024 * 1024; // 100MB
        const imageFiles = Array.from(files).filter((f) => isValidImageType(f));
        if (imageFiles.length === 0) {
            setError && setError('avatar', { type: 'custom', message: 'Chỉ hỗ trợ ảnh PNG, JPG.' });
            return;
        }

        // Lấy file đầu tiên cho avatar
        const firstFile = imageFiles[0];
        if (firstFile.size > MAX_IMAGE_SIZE) {
            setError &&
                setError('avatar', {
                    type: 'custom',
                    message: 'Ảnh vượt quá 100MB. Vui lòng chọn ảnh khác.',
                });
            return;
        }

        setSelectedFile(firstFile);
        const firstFileData = await fileToBase64(firstFile);
        setValue('avatar', firstFileData.split(',')[1]);
        clearErrors && clearErrors('avatar');

        // Xử lý các file còn lại (từ thứ 2 trở đi) cho slideshow
        if (imageFiles.length > 1) {
            const remainingFiles = imageFiles.slice(1);
            const base64Array = [];
            let hasOversize = false;

            for (const file of remainingFiles) {
                if (file.size > MAX_IMAGE_SIZE) {
                    hasOversize = true;
                    continue;
                }
                const fileData = await fileToBase64(file);
                base64Array.push(fileData.split(',')[1]);
            }

            setValue('slideshow', base64Array);
            if (hasOversize) {
                setError &&
                    setError('slideshow', {
                        type: 'custom',
                        message: 'Một số ảnh slideshow vượt quá 100MB và đã bị bỏ qua.',
                    });
            } else {
                clearErrors && clearErrors('slideshow');
            }
        } else {
            clearErrors && clearErrors('slideshow');
        }
    };

    const onSelectFile = async (e) => {
        if (!e.target.files || e.target.files.length === 0) {
            return;
        }
        await processFiles(Array.from(e.target.files));
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isDragging) setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDragging) setIsDragging(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const dtFiles =
            e.dataTransfer && e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
        if (dtFiles.length === 0) return;
        await processFiles(dtFiles);
    };

    // Hàm để lấy tất cả ảnh từ avatar và slideshow
    const getAllImages = () => {
        const currentAvatar = getValues('avatar') || avatar || '';
        const currentSlideshow = getValues('slideshow') || slideshow || [];
        const images = [];

        // Thêm avatar nếu có
        if (currentAvatar && currentAvatar !== '') {
            images.push({
                type: 'avatar',
                src:
                    typeof currentAvatar === 'string' && currentAvatar.startsWith('http')
                        ? currentAvatar
                        : `data:image/jpeg;base64,${currentAvatar}`,
                name: 'Ảnh thumbnail',
            });
        }

        // Thêm slideshow nếu có
        if (currentSlideshow.length > 0) {
            currentSlideshow.forEach((base64Data, index) => {
                images.push({
                    type: 'slideshow',
                    src:
                        typeof base64Data === 'string'
                            ? `data:image/jpeg;base64,${base64Data}`
                            : base64Data?.url,
                    name: `Ảnh slideshow ${index + 1}`,
                    index: index,
                });
            });
        }

        return images;
    };

    // Cập nhật danh sách ảnh khi có thay đổi
    useEffect(() => {
        const images = getAllImages();
        setAllImages(images);
    }, [disabled, getValues('avatar'), getValues('slideshow')]);

    useEffect(() => {
        if (avatar) {
            setPreview(avatar);
        }
    }, [avatar, disabled]);
    return (
        <>
            <div>
                {!disabled && (
                    <>
                        <input
                            style={{ display: 'none' }}
                            accept={acceptImage}
                            type='file'
                            multiple
                            onChange={onSelectFile}
                            id='icon-button-photo'
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <label
                                htmlFor='icon-button-photo'
                                className={`${classes.uploadArea} ${
                                    isDragging ? classes.uploadAreaDragging : ''
                                }`}
                                onDragOver={handleDragOver}
                                onDragEnter={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >
                                <img src={icons.uploadImg} alt='uploadImg' />
                                <div className={classes.labelText}>
                                    <p className={classes.labelText1}>Kéo thả hình ảnh hoặc</p>
                                    <p className={classes.labelText2}>Tải lên</p>
                                </div>
                                <div className={classes.labelInfoImg}>
                                    <p className={classes.labelTypeImg}>Hỗ trợ: JPG, PNG</p>
                                    <p className={classes.labelCapaImg}>Dung lượng tối đa: 100MB</p>
                                </div>
                            </label>
                        </div>
                    </>
                )}

                {/* Hiển thị tất cả ảnh theo thứ tự avatar trước, slideshow sau */}
                {allImages.length > 0 ? (
                    disabled ? (
                        <div className={classes.imageContainerIsView}>
                            {allImages?.map((image, index) => (
                                <div key={index} className={classes.imageItemIsView}>
                                    <img
                                        src={image.src}
                                        alt={image.name}
                                        className={classes.thumbnailIsView}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={classes.imageContainer}>
                            {allImages?.map((image, index) => (
                                <div key={index} className={classes.imageItem}>
                                    <img
                                        src={image.src}
                                        alt={image.name}
                                        className={classes.thumbnail}
                                    />
                                    <div className={classes.imageInfo}>
                                        <Typography className={classes.fileName}>
                                            {image.name}
                                        </Typography>
                                        <div className={classes.progressContainer}>
                                            <LinearProgress
                                                variant='determinate'
                                                value={100}
                                                className={classes.progressBar}
                                            />
                                        </div>
                                    </div>
                                    <IconButton
                                        className={classes.closeButton}
                                        onClick={() => {
                                            if (image.type === 'avatar') {
                                                // Xóa avatar
                                                setValue('avatar', '');
                                                setSelectedFile(null);
                                                setPreview(null);
                                                clearErrors && clearErrors('avatar');
                                            } else {
                                                // Xóa ảnh từ slideshow
                                                const currentSlideshow =
                                                    getValues('slideshow') || [];
                                                const newSlideshow = currentSlideshow.filter(
                                                    (_, i) => i !== image.index
                                                );
                                                setValue('slideshow', newSlideshow);
                                                clearErrors && clearErrors('slideshow');
                                            }

                                            // Sau khi xóa, tự động sắp xếp lại: ảnh đầu tiên làm avatar, còn lại làm slideshow
                                            setTimeout(() => {
                                                const allImages = getAllImages();
                                                if (allImages.length > 0) {
                                                    // Ảnh đầu tiên trở thành avatar
                                                    const firstImage = allImages[0];
                                                    if (firstImage.type === 'slideshow') {
                                                        // Nếu ảnh đầu tiên là slideshow, chuyển thành avatar
                                                        const currentSlideshow =
                                                            getValues('slideshow') || [];
                                                        const newSlideshow =
                                                            currentSlideshow.filter(
                                                                (_, i) => i !== firstImage.index
                                                            );
                                                        setValue('slideshow', newSlideshow);
                                                        setValue(
                                                            'avatar',
                                                            firstImage.src.split(',')[1]
                                                        ); // Lấy base64 data
                                                        clearErrors && clearErrors('slideshow');
                                                        clearErrors && clearErrors('avatar');
                                                    }
                                                }
                                            }, 100);
                                        }}
                                    >
                                        <CloseIcon />
                                    </IconButton>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    <></>
                )}
            </div>
            <FormHelperText className={classes.textErrorForm}>
                {_.get(errors, 'avatar', false) && _.get(errors, 'avatar', false).message}
            </FormHelperText>
            <FormHelperText className={classes.textErrorForm}>
                {_.get(errors, 'slideshow', false) && _.get(errors, 'slideshow', false).message}
            </FormHelperText>
        </>
    );
};

export default ImageUpload;

const styleDivTitle = { display: 'flex', alignItems: 'center' };
