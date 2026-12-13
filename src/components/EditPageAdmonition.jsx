import React from 'react';
import Admonition from '@theme/Admonition';
import GithubIcon from '@site/static/images/icos/ico-github.svg';
import { useDoc } from '@docusaurus/plugin-content-docs/client';

const EDIT_BASE_URL = 'https://github.com/Datasance/docs.datasance.com/edit/main';

// The edit link comes from the page's source file, not its URL: a slug such as
// /reference or a folder index (index.mdx) does not map to a file name.
const EditPageAdmonition = () => {
  const { metadata } = useDoc();
  const filePath = metadata.source.replace(/^@site\//, '');
  const editLink = `${EDIT_BASE_URL}/${filePath}`;

  return (
    <Admonition
      type="note"
      icon={<GithubIcon />}
      title="See anything wrong with the document? Help us improve it!"
    >
      <p>
        <a href={editLink} target="_blank" rel="noopener noreferrer">
          Edit this page on GitHub!
        </a>
      </p>
    </Admonition>
  );
};

export default EditPageAdmonition;
