import * as React from 'react';
import {
    Box,
    Typography,
    FormHelperText,
    Popover,
    Divider,
    Tooltip,
    Zoom,
} from '@material-ui/core';
import { Rating } from '@material-ui/lab';
import iconInfo from '@assets/icon/iconInfo.svg';
import useStyles from './styles';
import { useController } from 'react-hook-form';
import iconRatingVerySatisfied from '@assets/icon/iconRatingVerySatisfied.svg';
import iconRatingVeryDissatisfied from '@assets/icon/iconRatingVeryDissatisfied.svg';
import iconRatingSatisfiedAlt from '@assets/icon/iconRatingSatisfiedAlt.svg';
import iconRatingSatisfied from '@assets/icon/iconRatingSatisfied.svg';
import iconRatingDissatisfied from '@assets/icon/iconRatingDissatisfied.svg';
import iconStarActive from '@assets/icon/iconStarActive.svg';
import iconStarInactive from '@assets/icon/iconStarInactive.svg';
import Icon from '@material-ui/core/Icon';
import StarIcon from '@material-ui/icons/Star';
import clsx from 'clsx';
import { dataSample } from './dataSample';
import { colors } from '@constants/colors';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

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
    const handleChange = () => {};

    function RatingCusomizeIcon(props) {
        const { icon, value, ...otherprops } = props;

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
                    <Tooltip
                        arrow
                        placement="bottom"
                        TransitionComponent={Zoom}
                        title={
                            <React.Fragment>
                                <Box className={classes.hover}>
                                    {
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>
                                                    <img
                                                        src={
                                                            dataSample.attribute.dataItems[
                                                                value - 1
                                                            ].icon
                                                        }
                                                        alt=""
                                                    />
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {
                                                        dataSample.attribute.dataItems[value - 1]
                                                            .detail.title
                                                    }
                                                </Box>
                                            </Box>
                                            {dataSample.attribute.dataItems[
                                                value - 1
                                            ].detail.list.map((detailItem) => (
                                                <Box className={classes.itemDetail}>
                                                    <Box className={classes.label}>
                                                        {detailItem.title}
                                                    </Box>
                                                    {detailItem.reasons.map((reason) => (
                                                        <li>{reason}</li>
                                                    ))}
                                                </Box>
                                            ))}
                                        </React.Fragment>
                                    }
                                </Box>
                            </React.Fragment>
                        }
                    >
                        <Icon className={classes.customIcon} {...otherprops}>
                            <img src={icon} alt="" />
                        </Icon>
                    </Tooltip>
                )}
                {process && (
                    <Tooltip
                        arrow
                        placement="bottom"
                        TransitionComponent={Zoom}
                        title={
                            <React.Fragment>
                                <Box className={classes.hover}>
                                    {
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box
                                                    className={classes.itemAlt}
                                                    style={{ marginLeft: 0 }}
                                                >
                                                    {
                                                        dataSample.process.dataItems[value - 1]
                                                            .detail.progess
                                                    }
                                                </Box>
                                            </Box>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>
                                                    {dataSample.process.dataItems[value - 1].icon}
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {
                                                        dataSample.process.dataItems[value - 1]
                                                            .detail.title
                                                    }
                                                </Box>
                                            </Box>
                                            {!_.isEmpty(
                                                dataSample.process.dataItems[value - 1].detail.list
                                            ) &&
                                                dataSample.process.dataItems[
                                                    value - 1
                                                ].detail.list.map((detailItem) => (
                                                    <Box className={classes.itemDetail}>
                                                        <Box className={classes.label}>
                                                            {detailItem.title}
                                                        </Box>
                                                        {!_.isEmpty(detailItem.reasons) &&
                                                            detailItem.reasons.map((reason) => (
                                                                <li>{reason}</li>
                                                            ))}
                                                    </Box>
                                                ))}
                                        </React.Fragment>
                                    }
                                </Box>
                            </React.Fragment>
                        }
                    >
                        <Box
                            height={10}
                            bgcolor={otherprops.color}
                            className={checkClasses(value)}
                        ></Box>
                    </Tooltip>
                )}
                {quality && (
                    <Tooltip
                        arrow
                        placement="bottom"
                        TransitionComponent={Zoom}
                        title={
                            <React.Fragment>
                                <Box className={classes.hover}>
                                    {
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>
                                                    <img
                                                        src={
                                                            dataSample.quality.dataItems[value - 1]
                                                                .icon
                                                        }
                                                        alt=""
                                                    />
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {
                                                        dataSample.quality.dataItems[value - 1]
                                                            .detail.title
                                                    }
                                                </Box>
                                            </Box>
                                            {dataSample.quality.dataItems[
                                                value - 1
                                            ].detail.list.map((detailItem) => (
                                                <Box className={classes.itemDetail}>
                                                    <Box className={classes.label}>
                                                        {detailItem.title}
                                                    </Box>
                                                    {detailItem.reasons.map((reason) => (
                                                        <li>{reason}</li>
                                                    ))}
                                                </Box>
                                            ))}
                                        </React.Fragment>
                                    }
                                </Box>
                            </React.Fragment>
                        }
                    >
                        <Icon className={classes.customIcon} {...otherprops}>
                            <img src={icon} alt="" />
                        </Icon>
                    </Tooltip>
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
                        icon={iconRatingVeryDissatisfied}
                        color={defaultValue >= 1 ? color : colors.smokeWhite}
                    />
                ),
                label: 'Very Dissatisfied',
            },
            2: {
                icon: (
                    <RatingCusomizeIcon
                        value={2}
                        icon={iconRatingDissatisfied}
                        color={defaultValue >= 2 ? color : colors.smokeWhite}
                    />
                ),
                label: 'Dissatisfied',
            },
            3: {
                icon: (
                    <RatingCusomizeIcon
                        value={3}
                        icon={iconRatingSatisfied}
                        color={defaultValue >= 3 ? color : colors.smokeWhite}
                    />
                ),
                label: 'Neutral',
            },
            4: {
                icon: (
                    <RatingCusomizeIcon
                        value={4}
                        icon={iconRatingSatisfiedAlt}
                        color={defaultValue >= 4 ? color : colors.smokeWhite}
                    />
                ),
                label: 'Satisfied',
            },
            5: {
                icon: (
                    <RatingCusomizeIcon
                        value={5}
                        icon={iconRatingVerySatisfied}
                        color={defaultValue === 5 ? color : colors.smokeWhite}
                    />
                ),
                label: 'Very Satisfied',
            },
        };
    };

    const customStarIcons = () => {
        return {
            1: {
                icon: (
                    <RatingCusomizeIcon
                        value={1}
                        icon={defaultValue >= 1 ? iconStarActive : iconStarInactive}
                    />
                ),
                label: 'Very Dissatisfied',
            },
            2: {
                icon: (
                    <RatingCusomizeIcon
                        value={2}
                        icon={defaultValue >= 2 ? iconStarActive : iconStarInactive}
                    />
                ),
                label: 'Dissatisfied',
            },
            3: {
                icon: (
                    <RatingCusomizeIcon
                        value={3}
                        icon={defaultValue >= 3 ? iconStarActive : iconStarInactive}
                    />
                ),
                label: 'Neutral',
            },
            4: {
                icon: (
                    <RatingCusomizeIcon
                        value={4}
                        icon={defaultValue >= 4 ? iconStarActive : iconStarInactive}
                    />
                ),
                label: 'Satisfied',
            },
            5: {
                icon: (
                    <RatingCusomizeIcon
                        value={5}
                        icon={defaultValue === 5 ? iconStarActive : iconStarInactive}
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
                    { [classes.disableIcon]: attribute && defaultValue !== value ? true : false }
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
                            <img src={icons.dashiconsInfo} alt="info" />
                        </Box>
                    )}
                </Box>
                <Box className={clsx(classes.root, { [classes.ratingbar]: process })}>
                    {process && (
                        <Rating
                            {...inputProps}
                            inputRef={ref}
                            ref={register}
                            size={size}
                            defaultValue={defaultValue}
                            name={name}
                            control={control}
                            style={{ alignSelf: 'center' }}
                            onChange={(event, newValue) =>
                                readOnly
                                    ? handleChange(name, newValue)
                                    : handelChangeValue(name, newValue)
                            }
                            IconContainerComponent={IconContainer}
                        />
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
                            style={{ alignSelf: 'center' }}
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
                            style={{ alignSelf: 'center' }}
                            onChange={(event, newValue) =>
                                readOnly
                                    ? handleChange(name, newValue)
                                    : handelChangeValue(name, newValue)
                            }
                            IconContainerComponent={IconContainer}
                        />
                    )}
                </Box>

                <FormHelperText className={classes.textErrorForm}>
                    {isError && t(error.message)}
                </FormHelperText>

                <Box>
                    <Popover
                        id={id}
                        open={open}
                        anchorEl={anchorEl}
                        onClose={handleClosePopover}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                    >
                        {process && (
                            <Box className={classes.helper}>
                                <Box className={classes.helperItem}>
                                    <Box className={classes.itemTitle}>
                                        {dataSample.process.title}
                                    </Box>
                                    {dataSample.process.dataItems.map((item, index) => (
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>{item.icon}</Box>
                                                <Box className={classes.itemAlt}>
                                                    {item.detail?.progess}
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {item.detail?.title}
                                                </Box>
                                            </Box>
                                            {!_.isEmpty(item.detail.list) &&
                                                item.detail.list.map((detailItem) => (
                                                    <Box className={classes.itemDetail}>
                                                        <Box className={classes.label}>
                                                            {detailItem.title}
                                                        </Box>
                                                        {!_.isEmpty(detailItem.reasons) &&
                                                            detailItem.reasons.map((reason) => (
                                                                <li>{reason}</li>
                                                            ))}
                                                    </Box>
                                                ))}
                                            {index !== dataSample.process.dataItems.length - 1 && (
                                                <Divider style={{ marginTop: 16 }} />
                                            )}
                                        </React.Fragment>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        {quality && (
                            <Box className={classes.helper}>
                                <Box className={classes.helperItem}>
                                    <Box className={classes.itemTitle}>
                                        {dataSample.quality.title}
                                    </Box>
                                    {dataSample.quality.dataItems.map((item, index) => (
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>
                                                    <img src={item.icon} alt="" />
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {item.detail.title}
                                                </Box>
                                            </Box>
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
                                            {index !== dataSample.quality.dataItems.length - 1 && (
                                                <Divider style={{ marginTop: 16 }} />
                                            )}
                                        </React.Fragment>
                                    ))}
                                </Box>
                            </Box>
                        )}
                        {attribute && (
                            <Box className={classes.helper}>
                                <Box className={classes.helperItem}>
                                    <Box className={classes.itemTitle}>
                                        {dataSample.attribute.title}
                                    </Box>
                                    {dataSample.attribute.dataItems.map((item, index) => (
                                        <React.Fragment>
                                            <Box className={classes.item}>
                                                <Box className={classes.itemIcon}>
                                                    <img src={item.icon} alt="" />
                                                </Box>
                                                <Box className={classes.itemAlt}>
                                                    {item.detail.title}
                                                </Box>
                                            </Box>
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
                                            {index !==
                                                dataSample.attribute.dataItems.length - 1 && (
                                                <Divider style={{ marginTop: 16 }} />
                                            )}
                                        </React.Fragment>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Popover>
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default RatingStartHelper;
