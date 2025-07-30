import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    styleText: {
        fontWeight: 600, 
        fontSize: 16
    },
    boxSearch: {
        display: 'flex',
    },
    textRanking: {
        fontWeight: 600, 
        fontSize: 20, 
        color: '#000000'
    },
    titleHead:{
        fontWeight: 600,
        fontSize: 20,
        lineHeight: "30px",
        color: "#000000",
    },
}))