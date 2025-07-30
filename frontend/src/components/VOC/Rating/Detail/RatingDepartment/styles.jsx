import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootRatingBox: {
        padding: 8,
        background: '#ffffff',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        overflow: 'hidden',
        height: 'calc(100% - 16px)',
        marginRight: 4,
    },
    headerRating: {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
    },
    name: {
        fontWeight: 500,
        fontSize: 16,
        lineHeight: '24px',
        color: '#343434',
    },
    code: {
        fontWeight: 400,
        fontSize: 12,
        lineHeight: '14px',
        color: '#7E7E7E',
    },
    detailCode: {
        fontWeight: 400,
        fontSize: 12,
        lineHeight: '14px',
        color: '#343434',
    },
    boxNameCode: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
    },
    buttonRating: {
        display: 'flex',
        justifyContent: 'flex-end',
        flex: 1,
    },
    mainRating: {
        paddingTop: 8,
        padding: '0 24px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
        maxHeight: 'calc(100vh - 290px)',
    },
    boxField: {
        marginTop: 4,
        paddingTop: 4,
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: 8,
        borderTop: '1px solid rgb(220, 220, 220)',
    },
    boxSelectField: {
        display: 'flex',
        gap: 24,
    },
    pointRating: {
        width: '33.333%',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
    },
    boxArea: {
        marginTop: 8,
        '& textarea': {
            minWidth: 'unset !important',
        },
        '& .MuiTypography-body1': {
            fontWeight: 500,
        },
    },
}));
