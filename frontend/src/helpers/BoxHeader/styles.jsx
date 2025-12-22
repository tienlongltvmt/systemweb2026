import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    headerRightText: {
        display: 'flex',
        flexDirection: 'rows',
        float: 'right',
        alignItems: 'baseline',
    },
    headerRight: {
        display: 'flex',
        flexDirection: 'rows',
        float: 'right',
    },
    title: {
        color: colors.titleBlack,
        fontWeight: 700,
    },
    titleActive: {
        color: '#007FFF',
        fontWeight: 500,
    },
    blockHeader: {
        padding: ' 0px 15px 21px 15px',
        // borderBottom: '1px solid #E6E8EC',
    },
    blockHeaderNoPadding: {
        padding: '0px 0px 0px 0px',
    },
    blockHeaderCenter: {},
    linkHelper: {
        display: 'flex',
        flexDirection: 'rows',
        float: 'right',
        fontSize: 16,
        fontWeight: 500,
        cursor: 'pointer',
        lineHeight: '150%',
        color: '#006FEE',
        // '&:hover': {
        //     color: '#4A90E2',
        // },
        justifyContent: 'flex-end',
    },
    workAmount: {
        display: 'flex',
        flexDirection: 'row',
        margin: 'auto',
    },
    blockLeft: {
        display: 'flex',
        width: 51,
        height: 51,
        borderRadius: 5,
        backgroundColor: '#007FFF',
        padding: 11,
        marginRight: 12,
        '& img': {},
    },
    blockRight: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    treeLaf: {
        backgroundColor: '#CCCCCC',
        width: 1,
        height: 16,
        margin: 'auto',
    },
    listItem: {
        padding: '20px',
        borderRadius: 16,
        maxHeight: '250px',
        overflowY: 'auto'
    },
    item: {
        // height: 50,
        color: '#26200C',
        '& img': {
            // marginRight: 8,
            // width: 14,
            // height: 12,
        },
        '&:hover': {
            background: 'transparent',
            color: '#005FAF'
        }
    },
    iconPopoverIcon: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: '#F2F6FA',
        marginTop: 1,
        flexShrink: 0,
    },
    boxLinkHelper: {
        display: 'flex',
        justifyContent: 'start',
        alignItems: 'start',
    },
    linkPopOver: {
        justifyContent: 'flex-end',
        position: 'relative',
    },
    popoverContainer: {
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: 8,
        zIndex: 1000,
        backgroundColor: '#fff',
        borderRadius: 16,
        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
        minWidth: 300,
        maxWidth: 400,
    },
    '@media(max-width:600px)': {
        boxLinkHelper: {
            justifyContent: 'start',
            marginTop: 8,
        },
        linkPopOver: {
            justifyContent: 'start',
        },
    },
}));
