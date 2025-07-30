import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    boxScore: {
        paddingLeft: 24,
    },
    PieChart: {
        '& div': {
            height: '100% !important',
            maxHeight: 220,
            minHeight: 220,
        },
    },
    '@media (max-width:750px)': {
        boxScore: {
            paddingLeft: 0,
        },
        BoxState:{
            flexDirection:'column',
        },
        boxStarted:{
            flexDirection:'column'
        }
    },
}))