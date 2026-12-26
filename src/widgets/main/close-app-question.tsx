import { BackHandler } from 'react-native'

import { useStrings } from '@/shared/language/language-context.ts'
import { Question } from '@/shared/ui/question.tsx'

const CLOSE_APP = 'close-app'

function CloseAppQuestion() {
  const strings = useStrings()
  return (
    <Question
      layer={CLOSE_APP}
      text={strings.closeAppQuestion}
      confirmLabel={strings.closeApp}
      onConfirm={() => BackHandler.exitApp()}
    />
  )
}

export { CLOSE_APP, CloseAppQuestion }
