import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        display: 'flex',
    },
    titleStyle: {
        fontSize: 14, color: colors?.black,
        fontWeight: '400',
        textAlign: 'center',
        alignSelf:'center'
    },
    headerBlock: {
        width: '100%',
        display: 'flex',
    },
    root: {
        display: 'contents',
        '& .MuiRating-icon': {
            margin: '0px 10px'
        },
    },
    ratingbar: {
        display: 'contents',
        '& .MuiRating-icon': {
            margin: '0px 10px'
        },
        '& .MuiRating-root': {
            width: '100%',
            '& .MuiRating-label': {
                width: '20%'
            }
        },
        "& .MuiBox-root":{
            height:10,
        }
    },
    info: {
        padding:4,
        '& img': {
            width: 17,
            height: 17
        }
    },
    icon: {
        width: '100%',
    },
    disableIcon: {
        opacity: 0.3
    },
    disableIconProcess: {
        zIndex: 1,
        backGroundColor: '#F5F5F5',
    },
    customIcon: {
        '& img': {
            width: '30px !important',
            height: '30px !important',
        },
        width: '30px !important',
        height: '30px !important',
        margin: '0px 10px'
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },

    // helper

    helper: {
        maxWidth: 600,
        maxHeight: 340,
        overflowY: 'auto',
        overflowX: 'hidden',
        borderRadius: 5,
        boxShadow: '0px 0px 6px rgba(0, 0, 0, 0.15)',
        padding: '15px 20px'
    },
    hover: {
        padding: '15px 20px',
        width: 700,
    },
    itemTitle: {
        fontSize: 16,
        fontWeight: 500
    },
    item: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: 16,
        marginTop: 16
    },
    itemAlt: {
        fontSize: 14,
        marginLeft: 30
    },
    itemDetail: {
        fontSize: 12,
        '& li': {
            marginLeft: 5,
            listStyleType: 'square',
        }
    },
    label: {
        marginTop: 10,
        fontWeight: 700,
    },
    boxRatingFirst:{
        borderRadius:'8px 0 0 8px',
    },
    boxRatingLast:{
        borderRadius:'0 8px 8px 0'
    },
    required: {
            color: colors.pink
    },
}));
