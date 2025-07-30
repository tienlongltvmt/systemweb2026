import { makeStyles } from "@material-ui/styles";

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    boxFilter:{
        display: 'flex',
        alignItems: 'center',
        gap:12,
        paddingTop:20,
        '& .MuiButton-root':{
            width:24,
            height:24,
            minWidth:'unset'
        }
    }
}))