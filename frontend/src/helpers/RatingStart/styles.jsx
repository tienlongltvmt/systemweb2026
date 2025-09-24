import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        display: 'flex',
    },
    titleStyle: {
        fontSize: 18, color: colors?.black,
        fontWeight: '500 !important',
        textAlign: 'center',
        alignSelf: 'center'
    },
    headerBlock: {
        width: '50%',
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
        '& .MuiBox-root': {
            height: 5,
            background: 'linear-gradient(270.08deg, #006CC7 -24.36%, #57B1FF 100.01%)',

        }
    },
    info: {
        marginLeft: 4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '& img': {
            width: 24,
            height: 24
        }
    },
    icon: {
        width: '100%',
    },
    disableIcon: {
        opacity: 0.6
    },
    disableIconProcess: {
        zIndex: 1,
        backGroundColor: '#F5F5F5',
    },
    enableIcon: {
        '& div': {
            border: '1px solid #005FAF'
        }
    },
    customIcon: {
        '& img': {
            width: '40px',
            height: '40px',
        },
        width: '40px',
        height: '40px',
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },

    // helper

    helper: {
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
        fontSize: 12,
        fontWeight: 400,
        color: colors.systemBlack,
        lineHeight: '150%',
        textAlign: 'center'
    },
    itemDetail: {
        fontSize: 12,
        fontWeight: 400,
        '& li': {
            listStyleType: 'disc',
        }
    },
    label: {
        fontSize: 14,
        color: colors.systemBlack,
        marginLeft: '-16px',
        fontWeight: 600,
        marginTop: 8
    },
    boxRatingFirst: {
        borderRadius: '8px 0 0 8px',
    },
    boxRatingLast: {
        borderRadius: '0 8px 8px 0'
    },
    required: {
        color: colors.pink
    },
    containerRatingProgress: {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
    },
    ratingProgressColor: {
        width: 24,
        height: 24,
        borderRadius: 4,
    },
    ratingProgressText: {
        color: colors.systemBlack,
        fontSize: 14,
        fontWeight: 400,
        lineHeight: '150%',
    },
    itemProgress: {
        display: 'flex',
        gap: 16
    },
    itemIcon: {
        width: 44,
        height: 44,
        borderRadius: 8
    },
    detailProgress: {
        display: 'flex',
        gap: 3,
        flexDirection: 'column'
    },
    titleProgress: {
        color: colors.systemBlack,
        fontWeight: 600,
        fontSize: 14,
        lineHeight: '150%',
    },
    desProgress: {
        color: colors.systemBlack,
        fontWeight: 400,
        fontSize: 12,
        lineHeight: '150%',
    },
    attributeIcon: {
        border: '1px solid #E3E3E3',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        borderRadius: 12,
        padding: 12,
        gap: 4,
        '& img': {
            height: 48,
            width: 48
        },
        '& p': {
            fontSize: 12,
            fontWeight: 400,
            color: colors.systemBlack,
            lineHeight: '150%',
            textAlign: 'center'
        }
    },
    attitudeContainer: {
        display: 'flex',
        gap: 32
    },
    itemAttitude: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100px',
        minWidth: '100px',
        height: '102px',
        padding: '12px 0',
        border: '1px solid #E3E3E3',
        flexDirection: 'column',
        borderRadius: 12,
        '& img': {
            height: 48,
            width: 48
        }
    }
}));
