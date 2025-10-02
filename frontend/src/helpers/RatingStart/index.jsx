import icons from '@assets/icon';
import { colors } from '@constants/colors';
import {
    Box,
    Divider,
    FormHelperText,
    Typography
} from '@material-ui/core';
import Icon from '@material-ui/core/Icon';
import { Rating } from '@material-ui/lab';
import CommonDialog from '@newCommon/Dialog';
import clsx from 'clsx';
import * as React from 'react';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { dataSample } from './dataSample';
import useStyles from './styles';

const RatingStartHelper = (props) => {
    const classes = useStyles();
    const {
        text,
        handelChangeValue,
        readOnly,
        row,
        txtStyle,
        size,
        boxStyle,
        name,
        register,
        isInfo,
        control,
        defaultValue,
        attribute,
        quality,
        process,
        error,
        require,
    } = props;
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        defaultValue,
        rules: { required: require },
    });
    const isError = Boolean(error);
    const { t } = useTranslation();
    const handleChange = () => { };

    function ratingProgressJob(level) {
        switch (level) {
            case 1:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '1')
                        : handelChangeValue(name, '1')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#F31212' }}></div>
                    <div className={classes.ratingProgressText}>Mức 1:  Dịch vụ tồi tệ</div>
                </div>;
            case 2:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '2')
                        : handelChangeValue(name, '2')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#EE6300' }}></div>
                    <div className={classes.ratingProgressText}>Mức 2:  Dịch vụ kém</div>
                </div>;
            case 3:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '3')
                        : handelChangeValue(name, '3')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#005FAF' }}></div>
                    <div className={classes.ratingProgressText}>Mức 3: Dịch vụ tiêu chuẩn</div>
                </div>;
            case 4:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '4')
                        : handelChangeValue(name, '4')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#27C6D7' }}></div>
                    <div className={classes.ratingProgressText}>Mức 4: Dịch vụ tốt</div>
                </div>;
            case 5:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '5')
                        : handelChangeValue(name, '5')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#00CD66' }}></div>
                    <div className={classes.ratingProgressText}>Mức 5: Dịch vụ xuất sắc/Vượt trội</div>
                </div>;
            default:
                return <div className={classes.containerRatingProgress} onClick={() =>
                    readOnly
                        ? handleChange(name, '5')
                        : handelChangeValue(name, '5')
                }>
                    <div className={classes.ratingProgressColor} style={{ background: '#00CD66' }}></div>
                    <div className={classes.ratingProgressText}>Mức 5: Dịch vụ xuất sắc/Vượt trội</div>
                </div>;
        }
    }

    function RatingCusomizeIcon(props) {
        const { icon, value, label, ...otherprops } = props;

        const checkClasses = (value) => {
            switch (value) {
                case 1:
                    return classes.boxRatingFirst;
                case 5:
                    return classes.boxRatingLast;
                default:
                    return;
            }
        };
        return (
            <React.Fragment>
                {attribute && (
                    <Icon  {...otherprops}>
                        <div className={classes.attributeIcon}>
                            <img src={icon} width={48} height={48} alt="" />
                            <p>{label}</p>
                        </div>
                    </Icon>
                )}
                {process && (
                    <Box
                        height={10}
                        bgcolor={otherprops.color}
                        className={checkClasses(value)}
                    ></Box>
                )}
                {quality && (
                    <Icon className={classes.customIcon} {...otherprops}>
                        <img src={icon} alt="" />
                    </Icon>
                )}
            </React.Fragment>
        );
    }

    const customIcons = () => {
        let color = colors.smokeWhite;
        switch (defaultValue) {
            case 1:
                color = colors.ratingRed;
                break;
            case 2:
                color = colors.ratingYellow;
                break;
            case 3:
                color = colors.ratingGreen;
                break;
            case 4:
                color = colors.ratingGreen;
                break;
            case 5:
                color = colors.ratingGreen;
                break;
            default:
                color = colors.smokeWhite;
                break;
        }

        return {
            1: {
                icon: (
                    <RatingCusomizeIcon
                        value={1}
                        icon={icons.Star1}
                        color={defaultValue >= 1 ? color : colors.smokeWhite}
                        label='Rất không hài lòng'
                    />
                ),
                label: 'Rất không hài lòng',
            },
            2: {
                icon: (
                    <RatingCusomizeIcon
                        value={2}
                        icon={icons.Star2}
                        color={defaultValue >= 2 ? color : colors.smokeWhite}
                        label='Không hài lòng'
                    />
                ),
                label: 'Không hài lòng',
            },
            3: {
                icon: (
                    <RatingCusomizeIcon
                        value={3}
                        icon={icons.Star3}
                        color={defaultValue >= 3 ? color : colors.smokeWhite}
                        label='Bình thường'
                    />
                ),
                label: 'Bình thường',
            },
            4: {
                icon: (
                    <RatingCusomizeIcon
                        value={4}
                        icon={icons.Star4}
                        color={defaultValue >= 4 ? color : colors.smokeWhite}
                        label='Hài lòng'
                    />
                ),
                label: 'Hài lòng',
            },
            5: {
                icon: (
                    <RatingCusomizeIcon
                        value={5}
                        icon={icons.Star5}
                        color={defaultValue === 5 ? color : colors.smokeWhite}
                        label='Rất hài lòng'
                    />
                ),
                label: 'Rất hài lòng',
            },
        };
    };

    const customStarIcons = () => {
        return {
            1: {
                icon: (
                    <RatingCusomizeIcon
                        value={1}
                        icon={defaultValue >= 1 ? icons.enabledStar : icons.disabledStar}
                    />
                ),
                label: 'Very Dissatisfied',
            },
            2: {
                icon: (
                    <RatingCusomizeIcon
                        value={2}
                        icon={defaultValue >= 2 ? icons.enabledStar : icons.disabledStar}
                    />
                ),
                label: 'Dissatisfied',
            },
            3: {
                icon: (
                    <RatingCusomizeIcon
                        value={3}
                        icon={defaultValue >= 3 ? icons.enabledStar : icons.disabledStar}
                    />
                ),
                label: 'Neutral',
            },
            4: {
                icon: (
                    <RatingCusomizeIcon
                        value={4}
                        icon={defaultValue >= 4 ? icons.enabledStar : icons.disabledStar}
                    />
                ),
                label: 'Satisfied',
            },
            5: {
                icon: (
                    <RatingCusomizeIcon
                        value={5}
                        icon={defaultValue === 5 ? icons.enabledStar : icons.disabledStar}
                    />
                ),
                label: 'Very Satisfied',
            },
        };
    };

    function IconContainer(propsIcon) {
        const { value, ...other } = propsIcon;
        return (
            <span
                className={clsx(
                    classes.icon,
                    { [classes.disableIcon]: !quality && !process && defaultValue < value },
                    { [classes.disableIconProcess]: !quality && process && defaultValue < value },
                    { [classes.disableIcon]: attribute && defaultValue !== value ? true : false },
                    { [classes.enableIcon]: attribute && defaultValue === value ? true : false },
                )}
            >
                {quality ? customStarIcons(value)[value].icon : customIcons(value)[value].icon}
            </span>
        );
    }

    // hepler Popover
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handleClickPopover = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClosePopover = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;

    return (
        <React.Fragment>
            <Box
                className={classes?.container}
                style={{ ...boxStyle, display: 'flex', flexDirection: row ? 'row' : 'column' }}
            >
                <Box className={classes.headerBlock}>
                    <Box className={classes.titleStyle} style={txtStyle}>
                        {text}
                    </Box>
                    {require && <Typography className={classes.required}> &nbsp;*</Typography>}

                    {isInfo && (
                        <Box
                            className={classes.info}
                            onClick={handleClickPopover}
                            aria-describedby={id}
                        >
                            <img src={icons.InfoCircle} alt="info" />
                        </Box>
                    )}
                </Box>
                <Box className={clsx(classes.root, { [classes.ratingbar]: process })}>
                    {process && (
                        ratingProgressJob(defaultValue)
                    )}
                    {attribute && (
                        <Rating
                            {...inputProps}
                            inputRef={ref}
                            ref={register}
                            size={size}
                            defaultValue={defaultValue}
                            name={name}
                            control={control}
                            style={{ justifyContent: 'space-between', gap: 20, marginTop: 16 }}
                            onChange={(event, newValue) =>
                                readOnly
                                    ? handleChange(name, newValue)
                                    : handelChangeValue(name, newValue)
                            }
                            IconContainerComponent={IconContainer}
                        />
                    )}
                    {quality && (
                        <Rating
                            {...inputProps}
                            // onError
                            inputRef={ref}
                            ref={register}
                            size={size}
                            defaultValue={defaultValue}
                            name={name}
                            control={control}
                            onChange={(event, newValue) =>
                                readOnly
                                    ? handleChange(name, newValue)
                                    : handelChangeValue(name, newValue)
                            }
                            IconContainerComponent={IconContainer}
                        />
                    )}
                </Box>
                {
                    isError &&
                    <FormHelperText className={classes.textErrorForm}>
                        {isError && t(error.message)}
                    </FormHelperText>
                }

                <Box>
                    <CommonDialog
                        id={id}
                        open={open}
                        anchorEl={anchorEl}
                        onClose={handleClosePopover}
                        maxWidth={'sm2'}
                        title=''
                        nameDialog={dataSample.attribute.title}
                        secondaryButton={{
                            text: 'Đóng',
                            variant: 'outlined',
                            onClick: handleClosePopover,
                            width: '180px',
                        }}
                    >
                        {process && (
                            <Box className={classes.helper}>
                                <Box className={classes.helperItem}>
                                    {dataSample.process.dataItems.map((item, index) => (
                                        <React.Fragment>
                                            <Box className={classes.itemProgress}>
                                                <Box className={classes.itemIcon}
                                                    style={{ background: item?.color }}></Box>
                                                <Box className={classes.detailProgress}>
                                                    <p className={classes.titleProgress}>
                                                        {item?.title}
                                                    </p>
                                                    <p className={classes.desProgress}>
                                                        {item?.description}
                                                    </p>
                                                </Box>
                                            </Box>
                                            {index !== dataSample.process.dataItems.length - 1 && (
                                                <Divider style={{ margin: '12px 0' }} />
                                            )}
                                        </React.Fragment>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        {attribute && (
                            <Box className={classes.helper}>
                                <Box className={classes.helperItem}>
                                    {dataSample.attribute.dataItems.map((item, index) => (
                                        <>
                                            <div key={index} className={classes.attitudeContainer}>
                                                <Box className={classes.itemAttitude}>
                                                    <Box className={classes.itemIcon}>
                                                        <img src={item.icon} alt="" />
                                                    </Box>
                                                    <Box className={classes.itemAlt}>
                                                        {item.detail.title}
                                                    </Box>
                                                </Box>
                                                <div>
                                                    {item.detail.list.map((detailItem) => (
                                                        <Box className={classes.itemDetail}>
                                                            <Box className={classes.label}>
                                                                {detailItem.title}
                                                            </Box>
                                                            {detailItem.reasons.map((reason) => (
                                                                <li>{reason}</li>
                                                            ))}
                                                        </Box>
                                                    ))}
                                                </div>
                                            </div>
                                            {index !==
                                                dataSample.attribute.dataItems.length - 1 && (
                                                    <Divider style={{ margin: '12px 0' }} />
                                                )}
                                        </>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </CommonDialog>
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default RatingStartHelper;
