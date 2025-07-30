import * as React from 'react';
import {
    Box,
    TableCell,
    Tooltip,
    Typography,
    Zoom,
    Button,
    IconButton,
} from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';

function TableCellComponent(props) {
    const {
        isTitleAction,isShowAction,
        contentRate,
        onClickDetail,onClickRate,
        toolTipEnd,iconAction,txtTooltip,
        placement,
        ...otherProps
    } = props;
    const classes = useStyles();
    return (
        <React.Fragment>
            {
                isTitleAction && 
                    <Box 
                        className={classes.titleDetail}>
                        <Tooltip
                            title={contentRate || ''}
                            arrow
                            placement='top-start'
                            TransitionComponent={Zoom}
                        >
                            <Button onClick={onClickRate} className={classes?.btnRate}>
                                <Typography className={classes?.txtRate}>Đánh giá</Typography>
                            </Button>
                        </Tooltip>
                    </Box>
            }
            {
                isShowAction ? 
                    <Box className={classes.boxIcon} style={{justifyContent:placement,...otherProps}}>
                        <Tooltip
                            // arrow
                            title={txtTooltip}
                            placement="top"
                            TransitionComponent={Zoom}
                        >
                            <IconButton
                                component="div"
                                onClick={onClickDetail}
                                className={classes.iconButton}
                            >
                                <img className={ !iconAction ? classes.iconDetailStyle  : classes?.iconSlaStyle} 
                                    src={iconAction  ? icons[iconAction] : icons?.iconDuplicate}/>
                            </IconButton>
                        </Tooltip>
                    </Box> : ''
            }
        </React.Fragment>
    );
}
export default (React.memo(TableCellComponent));
 