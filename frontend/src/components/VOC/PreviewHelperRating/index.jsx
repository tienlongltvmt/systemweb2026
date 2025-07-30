import icons from '@assets/icon';
import PageComponent from '@commons/PageComponent';
import { Box } from '@material-ui/core';
import React, { useState } from 'react';
import { Document, Page } from 'react-pdf/dist/esm/entry.webpack';

const PreviewHelperRating = () => {
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
        setPageNumber(1);
    }

    return (
        <PageComponent>
            <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Document renderMode='svg' onLoadSuccess={onDocumentLoadSuccess}>
                    {Array.from(new Array(numPages), (el, index) => (
                        <>
                            <Page
                                key={`page_${index + 1}`}
                                pageNumber={index + 1}
                                // height="600"
                                scale={1.5}
                            />
                            <Box height='3px' bgcolor='#E5E5E5'></Box>
                        </>
                    ))}
                </Document>
            </div>
        </PageComponent>
    );
};

export default PreviewHelperRating;
