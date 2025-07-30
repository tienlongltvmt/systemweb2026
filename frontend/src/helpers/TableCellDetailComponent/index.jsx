import * as React from 'react';
import {
    Box,
    Tooltip,
    Typography,
    Zoom,
} from '@material-ui/core';
import useStyles from './styles';

function TableCellDetailComponent(props) {
    const {
        content,detailText, onClickDetail,toolTipEnd,
        ...otherProps
    } = props;
    const classes = useStyles();
    return (
        <Box 
            onClick={onClickDetail}
            className={classes.titleDetail}>
            <Tooltip
                title={
                    <Typography style={{padding:10}}>
                        {content}<br/>{detailText}
                    </Typography>
                }
                arrow
                placement='top-start'
                TransitionComponent={Zoom}
                className={classes.TitleContent}
            >
                <Typography style={{
                    fontSize:14,fontWeight:'400',
                    textOverflow:'ellipsis',
                    overflow: 'hidden',
                    whiteSpace:'nowrap'
                }}>{content}</Typography>
            </Tooltip>
        </Box>
    );
}
export default (React.memo(TableCellDetailComponent));
 