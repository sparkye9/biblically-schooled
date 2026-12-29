import type { Grade } from './types'

export const CAREER_LABELS = {
  doctor: 'Doctor',
  speaker: 'Public speaker',
  journalist: 'Journalist',
} as const
export type CareerTrack = keyof typeof CAREER_LABELS

interface Project {
  title: string
  goal: string
  tasks: Record<Grade, string>
  evidence: string
  stretch: string
}

// One short offline project per week. Revisit skills with a new example in
// later cycles rather than treating these as vocational credentials.
const PROJECTS: Record<CareerTrack, Project[]> = {
  doctor: [
    { title: 'Observe carefully', goal: 'Describe observations without guessing.', tasks: { 'pre-k': 'Look at a toy patient. Point to three body parts and say what you notice.', k: 'Draw a toy patient and label three body parts. Describe one observation.', '1st': 'Draw a body outline, label five parts, and separate two observations from guesses.' }, evidence: 'Names or labels body parts and describes something actually observed.', stretch: 'Explain the difference between an observation and a prediction.' },
    { title: 'A healthy heart', goal: 'Understand that the heart moves blood around the body.', tasks: { 'pre-k': 'Put a hand on your chest and feel your heartbeat. Draw a heart.', k: 'Feel your heartbeat while sitting and after gentle movement. Describe what changed.', '1st': 'Compare how your heartbeat feels before and after comfortable movement. Draw arrows to show blood moving through the body.' }, evidence: 'Explains that the heart pumps blood; movement is optional.', stretch: 'Explain why the body needs blood to circulate.' },
    { title: 'How we breathe', goal: 'Learn that lungs help us breathe.', tasks: { 'pre-k': 'Trace the outline of lungs on paper with a grown-up. Breathe normally and feel your chest move.', k: 'Draw two lungs and explain what happens to your chest as you breathe.', '1st': 'Draw and label nose, airway and lungs. Explain their roles using three sentences.' }, evidence: 'Describes one function of the lungs in their own words.', stretch: 'Compare breathing with the heartbeat: how do the systems work together?' },
    { title: 'Germs and hygiene', goal: 'Practice habits that help prevent illness.', tasks: { 'pre-k': 'Practice washing hands with soap and name when to wash.', k: 'Draw four steps for handwashing and tell a toy patient how to follow them.', '1st': 'Design a handwashing instruction card with sequence words and explain why soap and water help.' }, evidence: 'Demonstrates or explains effective handwashing.', stretch: 'Explain when washing hands matters during a typical day.' },
    { title: 'Food and energy', goal: 'Identify how food and water help the body.', tasks: { 'pre-k': 'Sort pretend foods into groups and name a drink that hydrates.', k: 'Draw a varied meal and tell how each part helps your body.', '1st': 'Plan a varied meal and water break. Explain how food supplies energy for play and learning.' }, evidence: 'Names a benefit of food and water without labeling foods or bodies as bad.', stretch: 'Explain how a meal can include different food groups.' },
    { title: 'Bones and muscles', goal: 'Explore how the body moves.', tasks: { 'pre-k': 'Bend your elbow gently, then draw or point to an arm and leg.', k: 'Draw a simple skeleton and show two joints that move.', '1st': 'Make a paper arm with a folding elbow. Explain how bones, joints and muscles work together.' }, evidence: 'Identifies a joint and explains its movement.', stretch: 'Compare the elbow with the knee.' },
    { title: 'Listen like a doctor', goal: 'Practice respectful listening and asking questions.', tasks: { 'pre-k': 'Ask a toy patient how it feels and listen to a grown-up’s answer.', k: 'Role-play a pretend checkup. Ask two questions and repeat what the toy patient says.', '1st': 'Role-play a pretend visit. Ask three open questions and summarize the toy patient’s answers without giving a diagnosis.' }, evidence: 'Listens, asks a respectful question and accurately retells an answer.', stretch: 'Explain when a child should ask a trusted adult for help.' },
    { title: 'Explain health kindly', goal: 'Communicate a health habit clearly.', tasks: { 'pre-k': 'Show a toy one healthy habit and say why it helps.', k: 'Make a picture poster about handwashing, water or sleep and share it.', '1st': 'Create a short illustrated health guide with three clear instructions and explain it to family.' }, evidence: 'Shares a safe, accurate health message in their own words.', stretch: 'Ask your listener to repeat one instruction; make it clearer if needed.' },
  ],
  speaker: [
    { title: 'Speak clearly', goal: 'Express one main idea.', tasks: { 'pre-k': 'Show a favorite object and name it in a full sentence.', k: 'Describe an object in two sentences: what it is and why you like it.', '1st': 'Give a 30-second talk with a main idea and two supporting details.' }, evidence: 'Communicates a clear main idea, with pointing or other supports if helpful.', stretch: 'Try again using a stronger opening sentence.' },
    { title: 'Tell a story', goal: 'Sequence a story with a beginning, middle and end.', tasks: { 'pre-k': 'Retell today’s Bible story with three pictures or actions.', k: 'Tell the Bible story using first, next and last.', '1st': 'Use a three-part outline to retell a story and explain its lesson.' }, evidence: 'Retells events in a sensible order.', stretch: 'Add one detail that explains why a character acted.' },
    { title: 'Use your voice', goal: 'Practice an understandable pace and volume.', tasks: { 'pre-k': 'Say a short sentence slowly enough for a listener to hear.', k: 'Read or repeat a short poem or verse, pausing at the end of each thought.', '1st': 'Read a short passage aloud with purposeful pauses; ask whether the listener understood.' }, evidence: 'Adjusts pace or uses an alternative communication method to be understood.', stretch: 'Try the same sentence with a different expression.' },
    { title: 'Explain how', goal: 'Give clear instructions in sequence.', tasks: { 'pre-k': 'Show someone how to stack three blocks.', k: 'Explain how to draw a simple shape using three steps.', '1st': 'Teach a family member a simple skill using an introduction, steps and a conclusion.' }, evidence: 'Listener can follow the steps.', stretch: 'Revise one step after your listener tries it.' },
    { title: 'Give a reason', goal: 'Support an opinion with reasons.', tasks: { 'pre-k': 'Choose a book and say “I like it because…”', k: 'Share an opinion and one reason; listen to a different opinion.', '1st': 'Give a one-minute opinion talk with two reasons and a respectful closing.' }, evidence: 'Connects an opinion to a reason.', stretch: 'Consider a different opinion without interrupting.' },
    { title: 'Listen and respond', goal: 'Answer questions thoughtfully.', tasks: { 'pre-k': 'Listen to a question about a picture and answer with words or pointing.', k: 'Share a picture and answer two questions about it.', '1st': 'Present a topic, invite two questions and respond with relevant details.' }, evidence: 'Answers a question related to the topic.', stretch: 'Say “I’m not sure; I can find out” when you don’t know.' },
    { title: 'Speak with kindness', goal: 'Encourage others with thoughtful words.', tasks: { 'pre-k': 'Say one specific kind thing to a family member.', k: 'Prepare two encouraging sentences for a sibling.', '1st': 'Prepare a short encouragement or prayer with one Bible principle and an example.' }, evidence: 'Shares an encouraging, respectful message.', stretch: 'Explain why the message matters to the listener.' },
    { title: 'Family presentation', goal: 'Plan, rehearse and deliver a short presentation.', tasks: { 'pre-k': 'Show a drawing and describe it in one or two sentences.', k: 'Prepare a three-sentence show-and-tell and answer one question.', '1st': 'Prepare a one- to two-minute talk using notes, an example and a closing.' }, evidence: 'Completes a presentation in a comfortable communication format.', stretch: 'Ask for one kind piece of feedback and revise the talk.' },
  ],
  journalist: [
    { title: 'Notice the details', goal: 'Distinguish what happened from what you imagine.', tasks: { 'pre-k': 'Look at a picture and tell a grown-up two things you can see.', k: 'Draw something you observed today and dictate or write two facts.', '1st': 'Write or dictate three observations from an event at home; label one question you still have.' }, evidence: 'Reports observed facts rather than invented details.', stretch: 'Explain how you could check an uncertain detail.' },
    { title: 'Ask good questions', goal: 'Develop who, what, when, where and why questions.', tasks: { 'pre-k': 'Ask a family member “What are you doing?” and listen.', k: 'Ask three questions about a family activity and draw the answers.', '1st': 'Prepare five W questions for a willing family member; record their answers accurately.' }, evidence: 'Asks relevant questions and reports an answer accurately.', stretch: 'Ask a follow-up question based on the answer.' },
    { title: 'Fact or opinion', goal: 'Separate checkable claims from preferences.', tasks: { 'pre-k': 'Compare “This block is red” with “Red is my favorite.”', k: 'Sort three statements about a toy into facts and opinions.', '1st': 'Write two facts and two opinions about a book and explain the difference.' }, evidence: 'Identifies a fact that could be checked and an opinion.', stretch: 'Explain how to verify a fact with a trusted source.' },
    { title: 'Write a headline', goal: 'Communicate the main point briefly.', tasks: { 'pre-k': 'Give a drawing a short title and tell what happened.', k: 'Write or dictate a brief headline for a home event, then add one sentence.', '1st': 'Write a factual headline and two-sentence report about a family activity.' }, evidence: 'Headline matches the event and does not exaggerate.', stretch: 'Rewrite the headline to be more precise.' },
    { title: 'Interview with care', goal: 'Listen, quote accurately and respect privacy.', tasks: { 'pre-k': 'Ask permission to ask a family member a question; repeat their answer.', k: 'Interview a willing family member and dictate one exact answer.', '1st': 'Interview a willing family member, distinguish their exact words from a summary, and ask permission before sharing.' }, evidence: 'Reports what was said without changing the meaning.', stretch: 'Write a follow-up question and ask permission before sharing the answer.' },
    { title: 'Check your sources', goal: 'Look for evidence before reporting.', tasks: { 'pre-k': 'Look at a nonfiction book with a grown-up and find one picture that answers a question.', k: 'Use a family book and an observation to check a simple question.', '1st': 'Compare two age-appropriate sources with a grown-up, note where each fact came from, and label anything uncertain.' }, evidence: 'Names where a fact came from.', stretch: 'Explain why two sources can sometimes disagree.' },
    { title: 'Report with pictures', goal: 'Use a clear caption to explain a picture.', tasks: { 'pre-k': 'Draw an event and tell a grown-up what the drawing shows.', k: 'Draw a scene from science or school and write or dictate a factual caption.', '1st': 'Draw two pictures of a science activity and caption each with what actually happened.' }, evidence: 'Caption describes the picture accurately.', stretch: 'Include what changed from the first picture to the second.' },
    { title: 'Family newsroom', goal: 'Plan, write and edit a short family news story.', tasks: { 'pre-k': 'Draw a family event and dictate one sentence about it.', k: 'Make a one-page family newspaper with a headline, drawing and two sentences.', '1st': 'Create a private family newsletter with a headline, three facts, an attributed quote and an illustration.' }, evidence: 'Shares an accurate private report and checks it with a grown-up.', stretch: 'Edit a detail for accuracy; do not publish identifying information.' },
  ],
}

export function isCareerTrack(value: unknown): value is CareerTrack {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CAREER_LABELS, value)
}

export function careerProject(track: CareerTrack, grade: Grade, week: number) {
  const index = Math.max(0, Math.min(35, Math.floor(week) - 1))
  const projects = PROJECTS[track]
  const project = projects[index % projects.length]
  const cycle = Math.floor(index / projects.length)
  const revisit = [
    undefined,
    'Use a different example than last time. Explain your work with fewer prompts.',
    'Create a new example, then teach the idea to a family member. Invite one question.',
    'Repeat with a new example. Compare your work with an earlier sample and improve one detail.',
    'Choose your best example, explain what you learned and save a drawing or written sample for your portfolio.',
  ][cycle]
  return {
    title: project.title, goal: project.goal, task: project.tasks[grade], evidence: project.evidence,
    stretch: project.stretch,
    revisit,
  }
}
export function careerKey(childId: string, track: CareerTrack, week: number) {
  return JSON.stringify([childId, track, week])
}
