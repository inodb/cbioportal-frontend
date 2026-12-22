import React from 'react';
import UsageAgreement from 'shared/components/UsageAgreement';
import { getServerConfig } from 'config/config';
import { getBrowserWindow } from 'cbioportal-frontend-commons';
import expiredStorage from 'expired-storage';

// Bumped with the agreement's terms, so everyone agrees to the current ones.
const STUDY_VIEW_WARNING_PERSISTENCE_KEY =
    'private_study_link_warning_dismissed3';

export function shouldShowStudyViewWarning() {
    // we want to show a warning message on private cbioportal instances
    // to prevent users from adding links in manuscripts
    // we don't want to show this in MSK CIS setting (iframe)
    const showStudyViewWarning =
        ['triage-portal', 'mskcc-portal'].includes(
            getServerConfig().app_name!
        ) && !getBrowserWindow().isMSKCIS;

    return (
        showStudyViewWarning &&
        new expiredStorage().getItem(STUDY_VIEW_WARNING_PERSISTENCE_KEY) !==
            'true'
    );
}

export const StudyAgreement: React.FunctionComponent<{}> = function({}) {
    return (
        <UsageAgreement
            alertMessage={
                <>
                    <span style={{ color: 'red' }}>Attention:</span>
                    &nbsp;Please read and follow the{' '}
                    <a
                        target="_blank"
                        href={
                            'https://mskcc.sharepoint.com/sites/pub-ResearchDG/SitePages/Home.aspx?ga=1'
                        }
                    >
                        rules about usage of MSK clinical sequencing data in
                        manuscripts
                    </a>
                    .
                </>
            }
            title={'Data Use Agreement'}
            dismissButtonText={'Acknowledge'}
            persistenceKey={STUDY_VIEW_WARNING_PERSISTENCE_KEY}
            expirationInDays={90}
            clauses={[
                <>
                    {' '}
                    When adding a link to a cBioPortal cohort in a manuscript,{' '}
                    <strong>
                        I will not link to this private portal (
                        {window.location.hostname})
                    </strong>
                    , but will instead link to this study on the public
                    cBioPortal (
                    <a href="https://www.cbioportal.org/" target="_blank">
                        cbioportal.org
                    </a>
                    ). Contact{' '}
                    <a href="mailto:cbioportal@cbio.mskcc.org">
                        cbioportal@cbio.mskcc.org
                    </a>{' '}
                    with any questions about getting the data transferred to the
                    public cBioPortal.
                </>,
                <>
                    I have read and agree to the{' '}
                    <a
                        href="https://mskcc.sharepoint.com/sites/pub-ResearchDG/SitePages/Home.aspx?ga=1"
                        target="_blank"
                    >
                        Memorial Hospital Research Data Governance publication
                        guidelines
                    </a>
                    .
                </>,
                <>
                    I am using this dataset for non-federally funded,
                    de-identified research or already have an approved IRB
                    protocol to cover federally funded or research that uses
                    PHI.
                </>,
                <>
                    I understand that data from the MSK Clinical Sequencing
                    Cohorts, including MSK-IMPACT, MSK-TARGET, and pathology
                    images, are available to MSK investigators only and are not
                    to be published or shared with anyone outside of MSK without
                    permission.
                </>,
                <>
                    I understand that it is considered standard practice to
                    involve a collaborator from Biostatistics for review of
                    statistical analysis prior to publication and the Department
                    of Pathology when working with pathology images.
                </>,
            ]}
        />
    );
};
