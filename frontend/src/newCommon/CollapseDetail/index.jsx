import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import React from 'react'
import useStyles from './styles';

function CollapseDetail(props) {
  const { defaultShow, children, title, titleStyle, paperStyle, typographyStyle } = props;
  const classes = useStyles();
  const [expanded, setExpanded] = React.useState(defaultShow);
  
  return (
    <div className={classes.root}>
      <Accordion 
        defaultExpanded={defaultShow}
        sx={paperStyle ? {
          '&.MuiPaper-root': {
            ...paperStyle
          }
        } : {}}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
          sx={typographyStyle ? {
            '& .MuiAccordionSummary-content .MuiTypography-root': {
              ...typographyStyle
            }
          } : {}}
        >
          <Typography className="title-collapse" component="span" style={{fontWeight: 400, marginBottom: 10, ...titleStyle}}>{title}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          {children}
        </AccordionDetails>
      </Accordion>
    </div>
  )
}

export default CollapseDetail