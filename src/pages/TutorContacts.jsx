import CollectionPage from './CollectionPage'
import TutorAccess from '../components/TutorAccess'

// "Your free time is over" form in the Ceeq AI tutor (ceeq-tutor.vercel.app):
// students who used up their free minutes and want to keep learning.
// `studentId` is their tutor account; a form's details show their free time,
// with a button to give them unlimited access (see components/TutorAccess).
export default function TutorContacts() {
  return (
    <CollectionPage
      title="Tutor Contacts"
      collectionName="tutorContacts"
      detailExtra={(doc) => <TutorAccess key={doc.id} contactId={doc.id} />}
    />
  )
}
